interface ISendMessageEvent {
  receiverId: string;
  content: string;
}

interface ISocketAckResponse {
  success: boolean;
  message?: string;
  data?: unknown;
}
