import { FollowerPicker } from "@/components/onboarding/FollowerPicker"
import { StepIndicator } from "@/components/onboarding/StepIndicator"

export default function FollowerPage() {
  return (
    <div>
      <StepIndicator current={2} total={3} labels={["Persona", "World", "Followers"]} />
      <h1 className="text-2xl font-bold mb-1">Pick Your First Follower</h1>
      <p className="text-sm text-gray-500 mb-6">Choose who joins your network first.</p>
      <FollowerPicker />
    </div>
  )
}
