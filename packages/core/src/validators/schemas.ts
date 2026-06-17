import { z } from 'zod';

// Auth Validators
export const LoginRequestSchema = z.object({
  email: z.string().email('Email non valida'),
  password: z.string().min(6, 'Password troppo corta'),
});

export const RegisterRequestSchema = z.object({
  email: z.string().email('Email non valida'),
  password: z.string().min(8, 'Password deve contenere almeno 8 caratteri'),
  firstName: z.string().min(1, 'Nome obbligatorio'),
  lastName: z.string().min(1, 'Cognome obbligatorio'),
  companyName: z.string().optional(),
});

// Properties Validators
export const CreatePropertySchema = z.object({
  internalName: z.string().min(1, 'Nome interno obbligatorio'),
  city: z.string().min(1, 'Città obbligatoria'),
  basePrice: z.number().positive('Prezzo deve essere positivo'),
  maxGuests: z.number().positive().optional(),
  bedrooms: z.number().positive().optional(),
  bathrooms: z.number().positive().optional(),
  address: z.string().optional(),
  zipCode: z.string().optional(),
  headline: z.string().optional(),
  description: z.string().optional(),
  minNights: z.number().positive().optional(),
  maxNights: z.number().positive().optional(),
  checkInTime: z.string().optional(),
  checkOutTime: z.string().optional(),
  cancellationPolicy: z.string().optional(),
  icalUrl: z.string().url('URL iCal non valido').optional(),
});

export const UpdatePropertySchema = CreatePropertySchema.partial();

// Maintenance Validators
export const CreateMaintenanceContactSchema = z.object({
  propertyId: z.string().min(1, 'ID proprietà obbligatorio'),
  name: z.string().min(1, 'Nome obbligatorio'),
  phone: z.string().regex(/^[\d\s\-\+\(\)]+$/, 'Telefono non valido'),
  email: z.string().email('Email non valida').optional(),
  category: z.enum(['IDRAULICO', 'ELETTRICISTA', 'PULIZIE', 'GIARDINIERE', 'GENERICO']),
  notes: z.string().optional(),
  isPreferred: z.boolean().optional(),
});

// Availability Validators
export const CreateAvailabilityBlockSchema = z.object({
  propertyId: z.string().min(1, 'ID proprietà obbligatorio'),
  startDate: z.string().datetime('Data inizio non valida'),
  endDate: z.string().datetime('Data fine non valida'),
  status: z.enum(['AVAILABLE', 'BOOKED', 'BLOCKED', 'PENDING']).optional(),
  notes: z.string().optional(),
}).refine(
  (data) => new Date(data.startDate) < new Date(data.endDate),
  { message: 'Data inizio deve essere prima della data fine' }
);

// Guests Validators
export const CreateGuestSchema = z.object({
  propertyId: z.string().min(1, 'ID proprietà obbligatorio'),
  guestName: z.string().min(1, 'Nome ospite obbligatorio'),
  guestEmail: z.string().email('Email non valida').optional(),
  guestPhone: z.string().optional(),
  checkInDate: z.string().datetime('Data check-in non valida'),
  checkOutDate: z.string().datetime('Data check-out non valida'),
  notes: z.string().optional(),
  totalAmount: z.number().positive().optional(),
}).refine(
  (data) => new Date(data.checkInDate) < new Date(data.checkOutDate),
  { message: 'Check-in deve essere prima di check-out' }
);

// Owners Validators
export const CreateOwnerSchema = z.object({
  firstName: z.string().min(1, 'Nome obbligatorio'),
  lastName: z.string().min(1, 'Cognome obbligatorio'),
  email: z.string().email('Email non valida').optional(),
  phone: z.string().optional(),
  mobile: z.string().optional(),
  notes: z.string().optional(),
});

export const UpdateOwnerSchema = CreateOwnerSchema.partial();

// Helper per validazione
export function validateRequest<T>(schema: z.ZodSchema, data: any): { data?: T; error?: string } {
  try {
    const validated = schema.parse(data);
    return { data: validated as T };
  } catch (err) {
    if (err instanceof z.ZodError) {
      const message = err.errors.map((e) => `${e.path.join('.')}: ${e.message}`).join('; ');
      return { error: message };
    }
    return { error: 'Validazione fallita' };
  }
}
