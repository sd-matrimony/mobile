import { sendApiReq, endPoints } from "@/services";

export function getStatics(name: string): Promise<string[]> {
  return sendApiReq<string[]>({
    isAuthenticated: false,
    url: `${endPoints.static}/${name}`,
  });
}
