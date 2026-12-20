import { prisma } from "../../lib/prisma";

// Create delivery slots
const createDeliverySlots = async (payload: any) => {
  const { date, slots } = payload;

  const createdSlots = await prisma.deliverySlot.createMany({
    data: slots.map((slot: any) => ({
      date: new Date(date),
      startTime: new Date(slot.startTime),
      endTime: new Date(slot.endTime),
      capacity: slot.capacity || 10,
    })),
  });

  return createdSlots;
};

// Get available delivery slots
const getAvailableDeliverySlots = async (date: string) => {
  const now = new Date();
  const earliestTime = new Date(now.getTime() + 2 * 60 * 60 * 1000);

  const slots = await prisma.deliverySlot.findMany({
    where: {
      date: new Date(date),
      isActive: true,
      startTime: {
        gte: earliestTime,
      },
    },
    orderBy: {
      startTime: "asc",
    },
  });

  return slots
    .filter(
      (slot) =>
        slot.bookedCount < slot.capacity && slot.endTime.getUTCHours() <= 16,
    )
    .map((slot) => ({
      ...slot,
      remaining: slot.capacity - slot.bookedCount,
    }));
};

export const deliverySlotsService = {
  createDeliverySlots,
  getAvailableDeliverySlots,
};
