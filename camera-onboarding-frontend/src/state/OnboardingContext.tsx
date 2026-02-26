import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type PropsWithChildren,
} from "react";
import type { CameraConfig, OnboardingState } from "../types";

interface OnboardingContextType {
  state: OnboardingState;
  updateState: (patch: Partial<OnboardingState>) => void;
  initializeCameras: (count: number) => void;
  updateCamera: (cameraIndex: number, patch: Partial<CameraConfig>) => void;
  resetAll: () => void;
}

const STORAGE_KEY = "camera-onboarding-state-v2";

const defaultState: OnboardingState = {
  projectName: "",
  cameraCount: 1,
  environment: "mixed",
  cameraContext: "",

  selectedFunctions: ["security"],
  incidentImpact: "medium",
  monitoringSchedule: "always",

  autoAlarms: true,
  alarmEscalation: "medium",
  responseOwner: "Supervisor de turno",
  responseSlaMinutes: 5,

  protocolKnowledge: "dont_know",
  currentViewMethod: "unknown",
  cameraBrand: "",
  cameraModel: "",
  hasCredentials: false,
  sameNetworkAsThor: true,

  modules: {
    inference: true,
    alerts: true,
    contention: true,
    overlays: true,
    stream: true,
  },

  integrations: ["internal_dashboard"],
  webhookUrl: "",

  wizardCompleted: false,
  cameras: [],
};

const OnboardingContext = createContext<OnboardingContextType | null>(null);

function buildCamera(index: number, state: OnboardingState, previous?: CameraConfig): CameraConfig {
  return {
    id: index + 1,
    name: previous?.name ?? `Camara ${index + 1}`,
    location: previous?.location ?? "",
    connectionMethod: previous?.connectionMethod ?? "auto_discovery",
    sourceType: previous?.sourceType ?? "unknown",
    sourceHint: previous?.sourceHint ?? "",
    streamUrl: previous?.streamUrl ?? "",
    roles: previous?.roles.length ? previous.roles : state.selectedFunctions,
    alarmEnabled: previous?.alarmEnabled ?? state.autoAlarms,
    integrations: previous?.integrations.length ? previous.integrations : state.integrations,
    zonePriority: previous?.zonePriority ?? "high",
    notes: previous?.notes ?? "",
    checks: previous?.checks ?? {
      reachability: "pending",
      auth: "pending",
      stream: "pending",
      fpsLatency: "pending",
      nvdec: "pending",
    },
  };
}

function readInitialState(): OnboardingState {
  if (typeof window === "undefined") {
    return defaultState;
  }

  const raw = window.localStorage.getItem(STORAGE_KEY);
  if (!raw) {
    return defaultState;
  }

  try {
    const parsed = JSON.parse(raw) as Partial<OnboardingState>;
    return {
      ...defaultState,
      ...parsed,
      selectedFunctions: parsed.selectedFunctions ?? defaultState.selectedFunctions,
      integrations: parsed.integrations ?? defaultState.integrations,
      cameras: parsed.cameras ?? defaultState.cameras,
      modules: {
        ...defaultState.modules,
        ...(parsed.modules ?? {}),
      },
    };
  } catch {
    return defaultState;
  }
}

export function OnboardingProvider({ children }: PropsWithChildren): JSX.Element {
  const [state, setState] = useState<OnboardingState>(() => readInitialState());

  useEffect(() => {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }, [state]);

  const value = useMemo<OnboardingContextType>(
    () => ({
      state,
      updateState: (patch) => {
        setState((prev) => ({ ...prev, ...patch }));
      },
      initializeCameras: (count) => {
        setState((prev) => {
          const safeCount = Math.max(1, Math.floor(count));
          const previousById = new Map(prev.cameras.map((camera) => [camera.id, camera]));

          const cameras = Array.from({ length: safeCount }, (_, index) =>
            buildCamera(index, prev, previousById.get(index + 1))
          );

          return {
            ...prev,
            cameraCount: safeCount,
            cameras,
          };
        });
      },
      updateCamera: (cameraIndex, patch) => {
        setState((prev) => {
          if (cameraIndex < 0 || cameraIndex >= prev.cameras.length) {
            return prev;
          }

          const cameras = [...prev.cameras];
          cameras[cameraIndex] = {
            ...cameras[cameraIndex],
            ...patch,
          };

          return {
            ...prev,
            cameras,
          };
        });
      },
      resetAll: () => {
        setState(defaultState);
      },
    }),
    [state]
  );

  return <OnboardingContext.Provider value={value}>{children}</OnboardingContext.Provider>;
}

export function useOnboarding(): OnboardingContextType {
  const context = useContext(OnboardingContext);
  if (!context) {
    throw new Error("useOnboarding must be used inside OnboardingProvider");
  }
  return context;
}
