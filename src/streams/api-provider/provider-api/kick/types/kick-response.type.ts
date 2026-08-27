export type GetSubscriptionType = {
  data: [
    {
      app_id: string;
      broadcaster_user_id: number;
      created_at: string;
      event: string;
      id: string;
      method: string;
      updated_at: string;
      version: number;
    },
  ];
  message: string;
};
