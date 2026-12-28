export type ActionState = {
  ok: boolean;
  message: string;
  code?: string;
};

export const initialActionState: ActionState = { ok: false, message: "" };
