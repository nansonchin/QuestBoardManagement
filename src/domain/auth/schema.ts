import z from "zod";

const email =  z.string().trim().toLowerCase().email("Enter a valid email address.")

export const signInSchema = z.object({
    email,
    password:z.string().min(1,"Enter your password")
})


export const signUpSchema = z
  .object({
    name: z.string().trim().min(2, "Enter your adventurer name (at least 2 characters).").max(40, "Keep the name under 40 characters."),
    email,
    password: z.string().min(8, "Use at least 8 characters.").max(128, "Use at most 128 characters."),
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "The passwords do not match.",
    path: ["confirmPassword"],
  });

  export type SignInInput = z.infer<typeof signInSchema>
  export type SignUpInput = z.infer<typeof signUpSchema>