import { useSettings } from '../context/SettingsContext.jsx';
import { useSimulator } from '../features/simulator/hooks/useSimulator.js';
import { initials } from '../utils/text.js';
import SimulatorControls from '../features/simulator/components/SimulatorControls.jsx';
import CustomerView from '../features/simulator/components/CustomerView.jsx';
import AgentView from '../features/simulator/components/AgentView.jsx';
import SummaryModal from '../features/simulator/components/SummaryModal.jsx';
import CompletionModal from '../features/simulator/components/CompletionModal.jsx';
import '../features/simulator/simulator.css';

export default function SimulatorPage() {
  const { customerName, agentName } = useSettings();
  const { state, busy, actions } = useSimulator();

  const agentInitials = initials(agentName);

  return (
    <div className="sim-page">
      <div className="sim-head">
        <h1>Live interaction simulator</h1>
        <span className="sim-sub">Human agent · Live chat</span>
      </div>

      <SimulatorControls
        state={state}
        busy={busy}
        onPrimary={actions.onPrimary}
        setInteractionType={actions.setInteractionType}
        setTemperament={actions.setTemperament}
      />

      <div className="sim-stage">
        <div className="sim-grid">
          <CustomerView
            state={state}
            agentInitials={agentInitials}
            onRate={actions.rate}
            onSubmit={actions.submitFeedback}
            onSkip={actions.skipFeedback}
          />
          <AgentView
            state={state}
            agentName={agentName}
            customerName={customerName}
            agentInitials={agentInitials}
            actions={actions}
          />
        </div>
      </div>

      {state.showModal && (
        <SummaryModal
          state={state}
          agentName={agentName}
          customerName={customerName}
          onClose={actions.closeModal}
          onDone={actions.startSurvey}
        />
      )}

      {state.showComplete && <CompletionModal onDone={actions.finishFeedback} />}
    </div>
  );
}
