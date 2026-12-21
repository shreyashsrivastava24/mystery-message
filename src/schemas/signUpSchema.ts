import {z} from 'zod'

// ek hi value thi isliye string se check, object v use kr skte hain
export const usernameValidation = z
      .string()
      .min(2,"Username must be of at least 2 characters")
      .max(20,"Username must be no more than 20 characters")
      .regex(/^[a-zA-Z0-9_]+$/,"Username must not contain speacial character")

// yha multiple cheezein check krni hai to object      
export const signUpSchema = z.object({
    username: usernameValidation,
    email: z.string().email({message: "Invalid email address"}),
    password: z.string().min(6,{message:"Password must be atleast of 6 characters"})
})      