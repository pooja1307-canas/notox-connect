import { useState } from "react";
import { X } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "sonner";

interface Props {
  targetName: string;
  onClose: () => void;
}

const levels = [
  { value: 0, label: "Level 0: Username + Designation + Photo" },
  { value: 1, label: "Level 1: + Career Background" },
  { value: 2, label: "Level 2: + Email + Social" },
  { value: 3, label: "Level 3: + Phone Number" },
];

const ConnectionRequestModal = ({ targetName, onClose }: Props) => {
  const [selectedLevel, setSelectedLevel] = useState(0);

  const handleSend = () => {
    toast.success(`Connection request (Level ${selectedLevel}) sent to ${targetName}!`);
    onClose();
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="absolute inset-0 bg-foreground/30"
          onClick={onClose}
        />
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.95 }}
          className="relative bg-card rounded-xl shadow-card-hover border border-border p-6 w-full max-w-md mx-4"
        >
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-display font-semibold text-foreground">
              Send Request to {targetName}
            </h3>
            <button onClick={onClose} className="text-muted-foreground hover:text-foreground transition-colors">
              <X className="w-5 h-5" />
            </button>
          </div>
          <div className="h-px bg-border mb-4" />

          <p className="text-sm text-muted-foreground mb-4">Select disclosure level:</p>

          <div className="space-y-2 mb-6">
            {levels.map((level) => (
              <label
                key={level.value}
                onClick={() => setSelectedLevel(level.value)}
                className={`flex items-center gap-3 p-3 rounded-lg cursor-pointer transition-all border active:scale-[0.98] ${
                  selectedLevel === level.value
                    ? "border-primary bg-accent"
                    : "border-border hover:bg-accent/50"
                }`}
              >
                <div
                  className={`w-4 h-4 rounded-full border-2 flex items-center justify-center transition-colors ${
                    selectedLevel === level.value ? "border-primary" : "border-muted-foreground"
                  }`}
                >
                  {selectedLevel === level.value && (
                    <div className="w-2 h-2 rounded-full gradient-purple" />
                  )}
                </div>
                <span className="text-sm text-foreground">{level.label}</span>
              </label>
            ))}
          </div>

          <div className="flex gap-3">
            <button
              onClick={onClose}
              className="flex-1 border border-primary text-primary font-medium py-2.5 rounded-lg text-sm hover:bg-accent transition-colors active:scale-95"
            >
              Cancel
            </button>
            <button
              onClick={handleSend}
              className="flex-1 gradient-purple text-primary-foreground font-medium py-2.5 rounded-lg text-sm hover:opacity-90 transition-opacity shadow-purple active:scale-95"
            >
              Send Request
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};

export default ConnectionRequestModal;
