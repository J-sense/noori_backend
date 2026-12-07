import type { ReactionType } from "../../../generated/prisma/enums";

export interface IToggleReactionPayload {
  type: ReactionType;
}
