export interface LuxdropReferralsResponse {
  id: number;
  username: string;
  avatar: string;
  wagered: number;
  deposited: number;
  stillUnderCode: boolean;
}

export interface LuxdropChatRooms {
  data: { rooms: { id: string }[] };
}

export interface LuxdropChatRoomsMessage {
  message: {
    id: string;
    content: string;
    user: { id: number; username: string };
  };
}
