import { z } from "zod";
import { ReactionType } from "../../../generated/prisma/enums";

export const toggleReactionSchema = z.object({
  type: z.nativeEnum(ReactionType),
});
