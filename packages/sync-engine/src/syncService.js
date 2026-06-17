"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.syncPropertyCalendar = syncPropertyCalendar;
const client_1 = require("@prisma/client");
const IcalProvider_1 = require("./providers/IcalProvider");
const prisma = new client_1.PrismaClient();
let provider = new IcalProvider_1.IcalProvider();
async function syncPropertyCalendar(propertyId, icalUrl) {
    console.log(`🔁 Starting sync for property ${propertyId}`);
    const blocks = await provider.fetchAvailability(propertyId, icalUrl);
    for (const block of blocks) {
        await prisma.availability_blocks.upsert({
            where: {
                propertyId_startDate: {
                    propertyId,
                    startDate: block.startDate,
                },
            },
            update: {
                endDate: block.endDate,
                status: block.status,
                notes: block.notes,
            },
            create: {
                id: Math.random().toString(36).substring(2, 15),
                propertyId,
                startDate: block.startDate,
                endDate: block.endDate,
                status: block.status,
                source: block.source,
                notes: block.notes,
                createdAt: new Date(),
                updatedAt: new Date(),
            },
        });
    }
    console.log(`✅ Sync completed for property ${propertyId}`);
}
