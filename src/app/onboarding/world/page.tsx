import { WorldPicker } from "@/components/onboarding/WorldPicker"
import { StepIndicator } from "@/components/onboarding/StepIndicator"

export default function WorldPage() {
  return (
    <div>
      <StepIndicator current={1} total={3} labels={["Persona", "World", "Followers"]} />
      <h1 className="text-2xl font-bold mb-1">Choose Your World</h1>
      <p className="text-sm text-gray-500 mb-6">Pick a scenario or create your own.</p>
      <WorldPicker />
    </div>
  )
}
