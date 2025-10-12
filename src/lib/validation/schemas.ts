import { z } from "zod";

export const adopterSignupSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(3, "Nome deve ter no mínimo 3 caracteres")
      .max(100, "Nome deve ter no máximo 100 caracteres"),
    email: z
      .string()
      .trim()
      .email("Email inválido")
      .max(255, "Email deve ter no máximo 255 caracteres"),
    phone: z
      .string()
      .optional()
      .refine((val) => !val || /^\(\d{2}\) \d{4,5}-\d{4}$/.test(val), {
        message: "Telefone inválido. Use o formato (XX) XXXXX-XXXX",
      }),
    cep: z
      .string()
      .regex(/^\d{5}-\d{3}$/, "CEP inválido. Use o formato XXXXX-XXX"),
    street: z
      .string()
      .trim()
      .min(3, "Endereço deve ter no mínimo 3 caracteres"),
    number: z.string().trim().min(1, "Número é obrigatório"),
    complement: z.string().optional(),
    neighborhood: z
      .string()
      .trim()
      .min(2, "Bairro deve ter no mínimo 2 caracteres"),
    city: z.string().trim().min(2, "Cidade deve ter no mínimo 2 caracteres"),
    state: z.string().trim().length(2, "Estado deve ter 2 caracteres"),
    password: z
      .string()
      .min(8, "Senha deve ter no mínimo 8 caracteres")
      .regex(/[A-Z]/, "Senha deve conter ao menos uma letra maiúscula")
      .regex(/[a-z]/, "Senha deve conter ao menos uma letra minúscula")
      .regex(/[0-9]/, "Senha deve conter ao menos um número"),
    confirmPassword: z.string(),
    acceptTerms: z.boolean().refine((val) => val === true, {
      message: "Você deve aceitar os termos",
    }),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "As senhas não coincidem",
    path: ["confirmPassword"],
  });

export const institutionSignupSchema = z.object({
  name: z
    .string()
    .trim()
    .min(3, "Nome deve ter no mínimo 3 caracteres")
    .max(150, "Nome deve ter no máximo 150 caracteres"),
  cnpj: z
    .string()
    .trim()
    .regex(
      /^\d{2}\.\d{3}\.\d{3}\/\d{4}-\d{2}$/,
      "CNPJ inválido. Use o formato XX.XXX.XXX/XXXX-XX"
    ),
  email: z
    .string()
    .trim()
    .email("Email inválido")
    .max(255, "Email deve ter no máximo 255 caracteres"),
  phone: z
    .string()
    .trim()
    .regex(
      /^\(\d{2}\) \d{4,5}-\d{4}$/,
      "Telefone inválido. Use o formato (XX) XXXXX-XXXX"
    ),
  cep: z
    .string()
    .regex(/^\d{5}-\d{3}$/, "CEP inválido. Use o formato XXXXX-XXX"),
  street: z.string().trim().min(3, "Endereço deve ter no mínimo 3 caracteres"),
  number: z.string().trim().min(1, "Número é obrigatório"),
  complement: z.string().optional(),
  neighborhood: z
    .string()
    .trim()
    .min(2, "Bairro deve ter no mínimo 2 caracteres"),
  city: z.string().trim().min(2, "Cidade deve ter no mínimo 2 caracteres"),
  state: z.string().trim().length(2, "Estado deve ter 2 caracteres"),
  description: z
    .string()
    .trim()
    .min(50, "Descrição deve ter no mínimo 50 caracteres")
    .max(500, "Descrição deve ter no máximo 500 caracteres"),
  policies: z
    .string()
    .trim()
    .min(50, "Políticas devem ter no mínimo 50 caracteres")
    .max(1000, "Políticas devem ter no máximo 1000 caracteres"),
  password: z.string().min(8, "Senha deve ter no mínimo 8 caracteres"),
  acceptTerms: z.boolean().refine((val) => val === true, {
    message: "Você deve aceitar os termos",
  }),
});

export const adopterOnboardingSchema = z.object({
  homeType: z.enum(["apartamento", "casa", "sitio"], {
    required_error: "Selecione o tipo de moradia",
  }),
  spaceM2: z
    .number()
    .min(20, "Espaço mínimo de 20m²")
    .max(10000, "Espaço máximo de 10.000m²"),
  hoursAwayPerDay: z
    .number()
    .min(0, "Mínimo 0 horas")
    .max(24, "Máximo 24 horas"),
  hasKids: z.boolean(),
  hasElderly: z.boolean(),
  allergies: z.boolean(),
  budget: z.number().min(0, "Orçamento deve ser maior ou igual a zero"),
  // Novos campos expandidos
  exerciseTimeAvailable: z
    .number()
    .min(0, "Mínimo 0 horas")
    .max(8, "Máximo 8 horas por dia"),
  barkingTolerance: z.enum(["baixa", "media", "alta"], {
    required_error: "Selecione sua tolerância a latidos",
  }),
  sheddingTolerance: z.enum(["baixa", "media", "alta"], {
    required_error: "Selecione sua tolerância a queda de pelo",
  }),
  adoptionReason: z
    .string()
    .min(10, "Descreva brevemente o motivo (mínimo 10 caracteres)")
    .max(300, "Descrição muito longa (máximo 300 caracteres)"),
  socialEnvironment: z.enum(["calmo", "moderado", "agitado"], {
    required_error: "Selecione o tipo de ambiente social",
  }),
  hasNearbyVet: z.boolean(),
  hasPetInsurance: z.boolean(),
  preferences: z.object({
    size: z
      .array(z.enum(["pequeno", "medio", "grande"]))
      .min(1, "Selecione ao menos um porte"),
    energy: z
      .array(z.enum(["baixa", "media", "alta"]))
      .min(1, "Selecione ao menos um nível de energia"),
    personality: z
      .array(
        z.enum([
          "calmo",
          "brincalhao",
          "independente",
          "afetuoso",
          "protetor",
          "sociavel",
        ])
      )
      .min(1, "Selecione ao menos uma personalidade"),
  }),
});

export const petSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Nome deve ter no mínimo 2 caracteres")
    .max(50, "Nome deve ter no máximo 50 caracteres"),
  age: z
    .number()
    .min(0, "Idade deve ser maior ou igual a zero")
    .max(30, "Idade deve ser menor que 30 anos"),
  size: z.enum(["pequeno", "medio", "grande"], {
    required_error: "Selecione o porte do pet",
  }),
  energy: z.enum(["baixa", "media", "alta"], {
    required_error: "Selecione o nível de energia",
  }),
  personality: z
    .array(
      z.enum([
        "calmo",
        "brincalhao",
        "independente",
        "afetuoso",
        "protetor",
        "sociavel",
      ])
    )
    .min(1, "Selecione ao menos uma personalidade")
    .max(6, "Selecione no máximo 6 personalidades"),
  breed: z.string().optional(),
  description: z
    .string()
    .trim()
    .min(20, "Descrição deve ter no mínimo 20 caracteres")
    .max(500, "Descrição deve ter no máximo 500 caracteres"),
  city: z
    .string()
    .trim()
    .min(3, "Cidade deve ter no mínimo 3 caracteres")
    .max(100, "Cidade deve ter no máximo 100 caracteres"),
  photos: z
    .array(z.string().url("URL inválida"))
    .min(1, "Adicione ao menos uma foto")
    .max(5, "Máximo de 5 fotos"),
});

export type AdopterSignupInput = z.infer<typeof adopterSignupSchema>;
export type InstitutionSignupInput = z.infer<typeof institutionSignupSchema>;
export type AdopterOnboardingInput = z.infer<typeof adopterOnboardingSchema>;
export type PetInput = z.infer<typeof petSchema>;
