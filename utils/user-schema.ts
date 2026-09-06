import { z } from "zod";

export const personalDetailsSchema = z.object({
  fullName: z.string().min(2, "Name must be at least 2 characters"),
  gender: z.string().min(1, "Gender is required"),
  dob: z.string().min(1, "Date of birth is required"),
  maritalStatus: z.string().min(1, "Marital status is required"),
  hasDisability: z.boolean(),
});

export const contactDetailsSchema = z.object({
  mobile: z
    .string()
    .regex(/^\d{10}$/, "Must be a valid 10-digit number")
    .optional()
    .or(z.literal("")),
  address: z
    .string()
    .min(5, "Address must be at least 5 characters")
    .optional()
    .or(z.literal("")),
  place: z.string().optional().or(z.literal("")),
});

export const professionalDetailsSchema = z
  .object({
    highestQualification: z.string().min(1, "Required"),
    qualifications: z.string().min(1, "Required"),
    companyLocation: z.string().optional(),
    companyName: z.string().optional(),
    profession: z.string().min(1, "Required"),
    sector: z.string().min(1, "Required"),
    salary: z.coerce.number(),
  })
  .refine(
    (d) =>
      !(d.profession === "Unemployed" && d.sector === "Unemployed") || d.salary === 0,
    { path: ["salary"], message: "Salary must be 0 when unemployed" }
  )
  .refine(
    (d) => d.sector === "Unemployed" || d.profession !== "Unemployed",
    { path: ["profession"], message: "Profession cannot be Unemployed if sector is not Unemployed" }
  )
  .refine(
    (d) =>
      d.profession === "Unemployed" && d.sector === "Unemployed"
        ? true
        : !!d.companyName?.trim(),
    { path: ["companyName"], message: "Company Name is required" }
  );

export const familyDetailsSchema = z.object({
  fatherName: z.string().min(2, "Father's name must be at least 2 characters"),
  motherName: z.string().min(2, "Mother's name must be at least 2 characters"),
  noOfBrothers: z.coerce.number().min(0).default(0),
  noOfSisters: z.coerce.number().min(0).default(0),
  birthOrder: z.coerce.number().min(1).default(1),
  isFatherAlive: z.boolean(),
  isMotherAlive: z.boolean(),
});

export const vedicHoroscopeSchema = z.object({
  rasi: z.string().optional().or(z.literal("")),
  lagna: z.string().optional().or(z.literal("")),
  nakshatra: z.string().optional().or(z.literal("")),
  dashaPeriod: z.string().optional().or(z.literal("")),
  placeOfBirth: z.string().optional().or(z.literal("")),
  timeOfBirth: z.string().optional().or(z.literal("")),
  vedicHoroscopePic: z.string().optional().or(z.literal("")),
  dosham: z.string().optional().or(z.literal("")),
});

export const otherDetailsSchema = z.object({
  motherTongue: z.string().optional().or(z.literal("")),
  houseType: z.string().optional().or(z.literal("")),
  religion: z.string().optional().or(z.literal("")),
  height: z.string().optional().or(z.literal("")),
  color: z.string().optional().or(z.literal("")),
  caste: z.string().optional().or(z.literal("")),
  subCaste: z.string().optional().or(z.literal("")),
});

export const partnerPreferencesSchema = z
  .object({
    minAge: z.coerce.number().min(18).optional().or(z.literal("")),
    maxAge: z.coerce.number().min(18).optional().or(z.literal("")),
    minQualification: z.string().optional().or(z.literal("")),
    sector: z.string().optional().or(z.literal("")),
    profession: z.string().optional().or(z.literal("")),
    minSalary: z.coerce.number().optional().or(z.literal("")),
    religion: z.string().optional().or(z.literal("")),
    caste: z.string().optional().or(z.literal("")),
    subCaste: z.string().optional().or(z.literal("")),
    motherTongue: z.string().optional().or(z.literal("")),
    location: z.string().optional().or(z.literal("")),
    expectation: z.string().optional().or(z.literal("")),
    maritalStatus: z.string().optional().or(z.literal("")),
  })
  .refine(
    (d) =>
      typeof d.minAge === "number" && typeof d.maxAge === "number"
        ? d.minAge < d.maxAge
        : true,
    { path: ["minAge"], message: "Min age must be less than max age" }
  );

export const signupSchema = z.object({
  email: z.string().email("Invalid email").optional().or(z.literal("")),
  password: z.string().min(8, "Password must be at least 8 characters"),
  ...personalDetailsSchema.shape,
  contactDetails: contactDetailsSchema,
  proffessionalDetails: professionalDetailsSchema,
  familyDetails: familyDetailsSchema,
  vedicHoroscope: vedicHoroscopeSchema,
  otherDetails: otherDetailsSchema,
  partnerPreferences: partnerPreferencesSchema,
});

export type SignupInput = z.infer<typeof signupSchema>;
