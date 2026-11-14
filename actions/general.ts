import { sendApiReq, endPoints } from "@/services";

type staticsVersionT = Record<string, unknown> & {
  translations?: Record<string, Record<string, string>>
};

export function getStaticsVersion() {
  return sendApiReq<staticsVersionT>({
    isAuthenticated: false,
    url: `${endPoints.static}/latest.json`,
  });
}

export function getStatics(name: string): Promise<string[]> {
  return sendApiReq<string[]>({
    isAuthenticated: false,
    url: `${endPoints.static}/${name}`,
  });
}

export function getStaticsMap(name: string): Promise<Record<string, string>> {
  return sendApiReq<Record<string, string>>({
    isAuthenticated: false,
    url: `${endPoints.static}/${name}`,
  });
}
