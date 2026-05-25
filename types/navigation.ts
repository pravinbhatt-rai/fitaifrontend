export type AuthStackParams = {
  login: undefined;
  register: undefined;
};

export type TabsParams = {
  index: undefined;
  workout: undefined;
  nutrition: undefined;
  profile: undefined;
};

export type RootStackParams = AuthStackParams & TabsParams;
