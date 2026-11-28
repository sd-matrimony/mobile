import { sendApiReq, endPoints } from "@/services";

export function createOrder(data: unknown) {
  return sendApiReq({ url: endPoints.createOrder, method: "POST", data });
}

export function verifyPayment(data: { merchantOrderId: string }) {
  return sendApiReq({ url: endPoints.verifyPayment, method: "POST", data });
}
