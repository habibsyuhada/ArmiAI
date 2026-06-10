import { PersonaForm } from "@/components/onboarding/PersonaForm"
import { StepIndicator } from "@/components/onboarding/StepIndicator"

export default function PersonaPage() {
  return (
    <div>
      <StepIndicator current={0} total={3} labels={["Persona", "World", "Followers"]} />
      <h1 className="text-2xl font-bold mb-1">Create Your Persona</h1>
      <p className="text-sm text-gray-500 mb-6">Who are you in this world?</p>
      <PersonaForm />
    </div>
  )
}
