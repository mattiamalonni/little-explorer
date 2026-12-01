"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AuthScreen } from "@/features/auth/components/auth-screen";
import { AppLoading } from "@/features/gamification/components/app-loading";
import {
  GamificationContext,
  type InitialSession,
  type SessionPayload,
  type SessionUser,
  type SyncState,
} from "@/features/gamification/components/gamification-context";
import { ProgressPanel } from "@/features/gamification/components/progress-panel";
import { SiteHeader } from "@/features/gamification/components/site-header";
import {
  normalizeGameSettings,
  normalizeGameSetting,
  settingKey,
  type GameSetting,
  type GameSettings,
} from "@/features/gamification/lib/game-settings";
import {
  applyRound,
  clearProgress,
  createDefaultProgress,
  dayKey,
  loadProgress,
  normalizeProgress,
  WORLDS,
  type Progress,
  type RoundInput,
  type RoundReward,
  type World,
} from "@/features/gamification/lib/progress";
import { clearOfflineState, readOfflineState, trimRewards, writeOfflineState } from "@/features/gamification/lib/offline-queue";
import { clearOfflinePages } from "@/features/pwa/service-worker";
function hasMeaningfulProgress(progress: Progress): boolean {
  return (
    progress.stars > 0 ||
    progress.rounds > 0 ||
    progress.games.length > 0 ||
    progress.badges.length > 0 ||
    WORLDS.some((world) => progress.correct[world] > 0)
  );
}

export function GamificationProvider({
  children,
  initialSession = { status: "unknown" },
}: {
  children: React.ReactNode;
  initialSession?: InitialSession;
}) {
  const [progress, setProgress] = useState<Progress>(() =>
    initialSession.status === "ready" ? normalizeProgress(initialSession.payload.progress) : createDefaultProgress(),
  );
  const [settings, setSettings] = useState<GameSettings>(() =>
    initialSession.status === "ready" ? normalizeGameSettings(initialSession.payload.settings) : {},
  );
  const [hydrated, setHydrated] = useState(initialSession.status === "ready");
  const [status, setStatus] = useState<"loading" | "auth" | "ready" | "error">(
    initialSession.status === "ready" ? "ready" : initialSession.status === "auth" ? "auth" : "loading",
  );
  const [bootstrapAttempt, setBootstrapAttempt] = useState(0);
  const [user, setUser] = useState<SessionUser | null>(initialSession.status === "ready" ? initialSession.payload.user : null);
  const [authBusy, setAuthBusy] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [syncState, setSyncState] = useState<SyncState>("idle");
  const [confirmedRewards, setConfirmedRewards] = useState<Record<string, RoundReward>>({});
  const [serverToday, setServerToday] = useState<string | null>(
    initialSession.status === "ready" ? (initialSession.payload.today ?? null) : null,
  );
  const [hasLegacyProgress, setHasLegacyProgress] = useState(() => hasMeaningfulProgress(loadProgress()));
  const [panelOpen, setPanelOpen] = useState(false);
  const progressRef = useRef(progress);
  const rewardsRef = useRef(new Map<string, RoundReward>());
  const pendingRoundsRef = useRef(new Map<string, RoundInput>());
  const savingRoundsRef = useRef(false);
  const pendingSettingsRef = useRef(new Map<string, { world: World; gameId: string; setting: GameSetting }>());
  const savingSettingsRef = useRef(false);
  const pendingResetRef = useRef(false);
  const flushingResetRef = useRef(false);
  const userRef = useRef<SessionUser | null>(user);

  /** Copia su dispositivo delle partite non ancora confermate (vedi offline-queue). */
  const persistOffline = useCallback(() => {
    const current = userRef.current;
    if (!current) return;
    writeOfflineState(current.id, {
      progress: progressRef.current,
      pending: [...pendingRoundsRef.current.values()],
      rewards: trimRewards(rewardsRef.current),
    });
  }, []);

  const applySession = useCallback((payload: SessionPayload) => {
    const next = normalizeProgress(payload.progress);
    userRef.current = payload.user;
    progressRef.current = next;
    rewardsRef.current.clear();
    pendingRoundsRef.current.clear();
    pendingSettingsRef.current.clear();
    pendingResetRef.current = false;
    setConfirmedRewards({});
    setServerToday(payload.today ?? dayKey());
    setProgress(next);
    setSettings(normalizeGameSettings(payload.settings));
    setUser(payload.user);
    setStatus("ready");
    setHydrated(true);
    setSyncState("idle");
    setAuthError(null);
  }, []);

  useEffect(() => {
    // Il layout risolve già la sessione sul server: niente round-trip iniziale.
    if (initialSession.status !== "unknown") return;

    let cancelled = false;

    async function bootstrap() {
      try {
        const response = await fetch("/api/me", { cache: "no-store" });
        if (cancelled) return;

        if (response.ok) {
          applySession((await response.json()) as SessionPayload);
          return;
        }

        // Solo 401 significa "non sei entrato": un 5xx è un errore temporaneo, non un logout.
        if (response.status === 401) {
          setStatus("auth");
          return;
        }
        setStatus("error");
        setAuthError("Non riusciamo a caricare i tuoi progressi. Controlla la connessione e riprova.");
      } catch {
        if (cancelled) return;
        setStatus("error");
        setAuthError("Non riusciamo a collegarci. Controlla la connessione e riprova.");
      }
    }

    void bootstrap();
    return () => {
      cancelled = true;
    };
  }, [applySession, bootstrapAttempt, initialSession.status]);

  const retryBootstrap = useCallback(() => {
    setStatus("loading");
    setAuthError(null);
    setBootstrapAttempt((attempt) => attempt + 1);
  }, []);

  const handleSessionExpired = useCallback(() => {
    pendingRoundsRef.current.clear();
    pendingSettingsRef.current.clear();
    pendingResetRef.current = false;
    setConfirmedRewards({});
    setUser(null);
    setHydrated(false);
    setStatus("auth");
    setSyncState("idle");
    setAuthError("La sessione è scaduta. Entra di nuovo per ritrovare i tuoi progressi.");
  }, []);

  // Invia solo il delta della partita: il server ricalcola e restituisce il progresso autorevole.
  const flushRounds = useCallback(async () => {
    if (savingRoundsRef.current) return;
    savingRoundsRef.current = true;
    setSyncState("saving");

    try {
      while (pendingRoundsRef.current.size > 0) {
        const entry = pendingRoundsRef.current.entries().next().value;
        if (!entry) break;
        const [roundId, input] = entry;
        pendingRoundsRef.current.delete(roundId);

        try {
          const response = await fetch("/api/progress/rounds", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(input),
            // La partita deve arrivare anche se il bambino chiude subito la scheda.
            keepalive: true,
          });

          if (response.status === 401) {
            handleSessionExpired();
            return;
          }

          if (!response.ok) {
            pendingRoundsRef.current.set(roundId, input);
            setSyncState("error");
            return;
          }

          const result = (await response.json()) as { progress: Progress; reward: RoundReward };
          rewardsRef.current.set(roundId, result.reward);
          // La reward confermata dal DB sostituisce quella ottimistica nella schermata risultati.
          setConfirmedRewards((current) => ({ ...current, [roundId]: result.reward }));
          // Se nel frattempo è stato chiesto l'azzeramento, non riscrivere il progresso.
          // Con altre partite ancora in coda il progresso del server non le contiene: si tiene
          // quello del browser finché la coda non è vuota.
          if (!pendingResetRef.current && pendingRoundsRef.current.size === 0) {
            progressRef.current = result.progress;
            setProgress(result.progress);
          }
          persistOffline();
        } catch {
          // fetch fallisce solo senza rete: la partita resta salvata sul dispositivo e riparte
          // da sola all'evento "online" (vedi sotto).
          pendingRoundsRef.current.set(roundId, input);
          persistOffline();
          setSyncState("offline");
          return;
        }
      }

      if (pendingSettingsRef.current.size === 0 && !pendingResetRef.current) setSyncState("saved");
    } finally {
      savingRoundsRef.current = false;
    }
  }, [handleSessionExpired, persistOffline]);

  const flushReset = useCallback(async () => {
    if (flushingResetRef.current || !pendingResetRef.current) return;
    flushingResetRef.current = true;
    setSyncState("saving");

    try {
      const response = await fetch("/api/progress", { method: "DELETE", keepalive: true });
      if (response.status === 401) {
        pendingResetRef.current = false;
        handleSessionExpired();
        return;
      }
      if (!response.ok) {
        setSyncState("error");
        return;
      }
      pendingResetRef.current = false;
      setSyncState("saved");
    } catch {
      setSyncState("error");
    } finally {
      flushingResetRef.current = false;
    }
  }, [handleSessionExpired]);

  const flushSettings = useCallback(async () => {
    if (savingSettingsRef.current) return;
    savingSettingsRef.current = true;

    try {
      while (pendingSettingsRef.current.size > 0) {
        const entry = pendingSettingsRef.current.entries().next().value;
        if (!entry) break;
        const [key, update] = entry;
        pendingSettingsRef.current.delete(key);

        try {
          const response = await fetch("/api/settings", {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ world: update.world, gameId: update.gameId, setting: update.setting }),
            keepalive: true,
          });
          if (response.status === 401) {
            handleSessionExpired();
            return;
          }
          if (!response.ok) {
            pendingSettingsRef.current.set(key, update);
            setSyncState("error");
            return;
          }
        } catch {
          // Senza rete: le scelte restano valide su questo dispositivo e ripartono all'evento "online".
          pendingSettingsRef.current.set(key, update);
          setSyncState("offline");
          return;
        }
      }
      if (pendingRoundsRef.current.size === 0 && !pendingResetRef.current) setSyncState("saved");
    } finally {
      savingSettingsRef.current = false;
    }
  }, [handleSessionExpired]);

  const retrySave = useCallback(() => {
    if (pendingResetRef.current) {
      void flushReset();
      return;
    }
    if (pendingSettingsRef.current.size > 0) void flushSettings();
    void flushRounds();
  }, [flushReset, flushRounds, flushSettings]);

  const updateGameSetting = useCallback(
    (world: World, gameId: string, setting: GameSetting) => {
      const normalized = normalizeGameSetting(setting);
      setSettings((current) => ({ ...current, [settingKey(world, gameId)]: normalized }));
      pendingSettingsRef.current.set(settingKey(world, gameId), { world, gameId, setting: normalized });
      void flushSettings();
    },
    [flushSettings],
  );

  const clearAuthError = useCallback(() => setAuthError(null), []);

  const login = useCallback(
    async (name: string, password: string) => {
      setAuthBusy(true);
      setAuthError(null);

      try {
        const response = await fetch("/api/auth/login", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ name, password }),
        });
        const data = (await response.json().catch(() => null)) as (SessionPayload & { error?: string }) | null;

        if (!response.ok || !data?.user || data.progress === undefined) {
          setAuthError(data?.error ?? "Non siamo riusciti a farti entrare. Riprova.");
          return;
        }

        applySession(data);
      } catch {
        setAuthError("Non riusciamo a collegarci. Controlla la connessione e riprova.");
      } finally {
        setAuthBusy(false);
      }
    },
    [applySession],
  );

  const register = useCallback(
    async (name: string, password: string) => {
      setAuthBusy(true);
      setAuthError(null);

      const legacy = loadProgress();
      const shouldMigrate = hasMeaningfulProgress(legacy);

      try {
        const response = await fetch("/api/auth/register", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name,
            password,
            ...(shouldMigrate ? { initialProgress: legacy } : {}),
          }),
        });
        const data = (await response.json().catch(() => null)) as (SessionPayload & { error?: string }) | null;

        if (!response.ok || !data?.user || data.progress === undefined) {
          setAuthError(data?.error ?? "Non siamo riusciti a creare il tuo nome. Riprova.");
          return;
        }

        clearProgress();
        setHasLegacyProgress(false);
        applySession(data);
      } catch {
        setAuthError("Non riusciamo a collegarci. Controlla la connessione e riprova.");
      } finally {
        setAuthBusy(false);
      }
    },
    [applySession],
  );

  const logout = useCallback(async () => {
    try {
      await fetch("/api/auth/logout", { method: "POST" });
    } catch {
      // Anche senza rete, l'interfaccia torna alla schermata di accesso.
    }

    // Sul dispositivo non devono restare nome e progressi di chi è uscito.
    if (userRef.current) clearOfflineState(userRef.current.id);
    userRef.current = null;
    void clearOfflinePages();
    pendingRoundsRef.current.clear();
    pendingSettingsRef.current.clear();
    pendingResetRef.current = false;
    setConfirmedRewards({});
    const empty = createDefaultProgress();
    progressRef.current = empty;
    rewardsRef.current.clear();
    setProgress(empty);
    setSettings({});
    setUser(null);
    setHydrated(false);
    setStatus("auth");
    setPanelOpen(false);
    setSyncState("idle");
    setAuthError(null);
    setHasLegacyProgress(hasMeaningfulProgress(loadProgress()));
  }, []);

  const completeRound = useCallback(
    (input: RoundInput) => {
      const cached = rewardsRef.current.get(input.roundId);
      if (cached) return cached;

      // Feedback immediato; il server conferma (o corregge) il risultato in modo asincrono.
      // La data arriva dal server: streak e badge non dipendono dal fuso del browser.
      const result = applyRound(progressRef.current, input, serverToday ?? dayKey());
      progressRef.current = result.progress;
      rewardsRef.current.set(input.roundId, result.reward);
      setProgress(result.progress);
      pendingRoundsRef.current.set(input.roundId, input);
      // Prima su dispositivo, poi in rete: se l'app si chiude senza connessione la partita non si perde.
      persistOffline();
      void flushRounds();
      return result.reward;
    },
    [flushRounds, persistOffline, serverToday],
  );

  // Riprende le partite rimaste in coda (app chiusa offline) e ricorda le ricompense già date.
  const userId = user?.id ?? null;
  useEffect(() => {
    if (!userId || status !== "ready") return;
    const stored = readOfflineState(userId);
    if (!stored) return;
    for (const [roundId, reward] of Object.entries(stored.rewards)) {
      if (!rewardsRef.current.has(roundId)) rewardsRef.current.set(roundId, reward);
    }
    if (stored.pending.length === 0) return;
    for (const input of stored.pending) pendingRoundsRef.current.set(input.roundId, input);
    // Il progresso salvato include già le partite in coda: è più recente di quello della pagina.
    progressRef.current = stored.progress;
    // Sincronizzazione con un sistema esterno (localStorage), possibile solo dopo il montaggio.
    // oxlint-disable-next-line react/set-state-in-effect
    setProgress(stored.progress);
    void flushRounds();
  }, [flushRounds, status, userId]);

  // Appena torna la connessione, invia quello che è rimasto in coda.
  useEffect(() => {
    function handleOnline() {
      if (pendingRoundsRef.current.size > 0 || pendingSettingsRef.current.size > 0) retrySave();
    }
    window.addEventListener("online", handleOnline);
    return () => window.removeEventListener("online", handleOnline);
  }, [retrySave]);

  const openProgress = useCallback(() => setPanelOpen(true), []);
  const closeProgress = useCallback(() => setPanelOpen(false), []);

  const resetProgress = useCallback(async () => {
    const next = createDefaultProgress();
    progressRef.current = next;
    rewardsRef.current.clear();
    pendingRoundsRef.current.clear();
    pendingResetRef.current = true;
    if (userRef.current) clearOfflineState(userRef.current.id);
    setConfirmedRewards({});
    clearProgress();
    setProgress(next);

    // Un round già in volo deve finire prima del DELETE, altrimenti lo cancellerebbe.
    while (savingRoundsRef.current) {
      await new Promise((resolve) => setTimeout(resolve, 20));
    }
    await flushReset();
  }, [flushReset]);

  const value = useMemo(
    () => ({
      progress,
      hydrated,
      status,
      user,
      authBusy,
      authError,
      syncState,
      confirmedRewards,
      hasLegacyProgress,
      settings,
      updateGameSetting,
      login,
      register,
      clearAuthError,
      retryBootstrap,
      logout,
      retrySave,
      completeRound,
      openProgress,
      resetProgress,
    }),
    [
      progress,
      hydrated,
      status,
      user,
      authBusy,
      authError,
      syncState,
      confirmedRewards,
      hasLegacyProgress,
      settings,
      updateGameSetting,
      login,
      register,
      clearAuthError,
      retryBootstrap,
      logout,
      retrySave,
      completeRound,
      openProgress,
      resetProgress,
    ],
  );

  return (
    <GamificationContext.Provider value={value}>
      {status === "loading" ? (
        <AppLoading />
      ) : status === "auth" ? (
        <AuthScreen />
      ) : status === "error" ? (
        <main className="auth-shell">
          <section className="auth-card auth-loading" aria-labelledby="load-error-title">
            <h1 id="load-error-title">Un piccolo intoppo</h1>
            <p>{authError}</p>
            <button className="button button-primary" onClick={retryBootstrap}>
              Riprova
            </button>
          </section>
        </main>
      ) : (
        <>
          <SiteHeader />
          {children}
          {panelOpen && <ProgressPanel onClose={closeProgress} />}
        </>
      )}
    </GamificationContext.Provider>
  );
}
