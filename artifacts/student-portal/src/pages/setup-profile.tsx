import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { motion } from "framer-motion";
import { useLocation } from "wouter";
import { GraduationCap, ArrowRight, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useCreateProfileMutation } from "@/hooks/use-app-mutations";

const profileSchema = z.object({
  fullName: z.string().min(2, "Full name is required"),
  email: z.string().email("Valid email is required"),
  destinationCountry: z.string().min(2, "Please enter your destination country"),
  intendedProgram: z.string().min(2, "Please enter your intended program"),
});

type ProfileFormValues = z.infer<typeof profileSchema>;

export function SetupProfile() {
  const [, setLocation] = useLocation();
  const createProfile = useCreateProfileMutation();

  const form = useForm<ProfileFormValues>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      fullName: "",
      email: "",
      destinationCountry: "",
      intendedProgram: "",
    },
  });

  const onSubmit = (data: ProfileFormValues) => {
    createProfile.mutate({ data }, {
      onSuccess: () => {
        setLocation("/");
      }
    });
  };

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4 relative overflow-hidden">
      {/* Decorative background elements */}
      <div className="absolute top-0 left-0 w-full h-96 bg-primary/5 -skew-y-3 origin-top-left z-0" />
      <div className="absolute -bottom-32 -right-32 w-96 h-96 bg-accent/10 rounded-full blur-3xl z-0" />
      
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-md relative z-10"
      >
        <div className="bg-white rounded-2xl shadow-xl border border-border p-8 md:p-10">
          <div className="flex flex-col items-center text-center mb-8">
            <div className="bg-primary/10 p-3 rounded-2xl text-primary mb-4">
              <GraduationCap className="h-8 w-8" />
            </div>
            <h1 className="font-serif text-3xl font-bold text-foreground">Welcome to Veritas</h1>
            <p className="text-muted-foreground mt-2">Let's set up your applicant profile to begin the process.</p>
          </div>

          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5">
            <div className="space-y-2">
              <Label htmlFor="fullName">Legal Full Name</Label>
              <Input 
                id="fullName" 
                placeholder="As it appears on your passport" 
                className="h-12 rounded-xl bg-slate-50/50"
                {...form.register("fullName")}
              />
              {form.formState.errors.fullName && (
                <p className="text-sm text-destructive">{form.formState.errors.fullName.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="email">Contact Email</Label>
              <Input 
                id="email" 
                type="email" 
                placeholder="you@example.com" 
                className="h-12 rounded-xl bg-slate-50/50"
                {...form.register("email")}
              />
              {form.formState.errors.email && (
                <p className="text-sm text-destructive">{form.formState.errors.email.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="destinationCountry">Target Study Destination</Label>
              <Input 
                id="destinationCountry" 
                placeholder="e.g., United Kingdom, Canada" 
                className="h-12 rounded-xl bg-slate-50/50"
                {...form.register("destinationCountry")}
              />
              {form.formState.errors.destinationCountry && (
                <p className="text-sm text-destructive">{form.formState.errors.destinationCountry.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="intendedProgram">Intended Degree Program</Label>
              <Input 
                id="intendedProgram" 
                placeholder="e.g., MSc Computer Science" 
                className="h-12 rounded-xl bg-slate-50/50"
                {...form.register("intendedProgram")}
              />
              {form.formState.errors.intendedProgram && (
                <p className="text-sm text-destructive">{form.formState.errors.intendedProgram.message}</p>
              )}
            </div>

            <Button 
              type="submit" 
              className="w-full h-12 rounded-xl text-base mt-4 shadow-md shadow-primary/20 hover:shadow-lg transition-all"
              disabled={createProfile.isPending}
            >
              {createProfile.isPending ? (
                <Loader2 className="mr-2 h-5 w-5 animate-spin" />
              ) : (
                <>
                  Complete Setup <ArrowRight className="ml-2 h-4 w-4" />
                </>
              )}
            </Button>
          </form>
        </div>
      </motion.div>
    </div>
  );
}
