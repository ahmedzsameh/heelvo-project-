import React, { useState, useEffect } from 'react';
import { Card } from '@/components/ui/card';
import { Activity, Flame } from 'lucide-react';
import { Progress } from '@/components/ui/progress';

const StepCounter: React.FC = () => {
  const [steps, setSteps] = useState(0);
  const dailyGoal = 10000;
  const caloriesPerStep = 0.04; // Average calories burned per step
  
  const calories = Math.round(steps * caloriesPerStep);
  const progress = (steps / dailyGoal) * 100;

  useEffect(() => {
    // Simulate step counting (in real app, this would connect to a fitness API or device)
    const savedSteps = localStorage.getItem('dailySteps');
    const lastDate = localStorage.getItem('lastStepDate');
    const today = new Date().toDateString();

    if (lastDate === today && savedSteps) {
      setSteps(parseInt(savedSteps));
    } else {
      // Reset for new day
      localStorage.setItem('lastStepDate', today);
      localStorage.setItem('dailySteps', '0');
      setSteps(0);
    }

    // Simulate random step increments (demo purposes)
    const interval = setInterval(() => {
      setSteps(prev => {
        const newSteps = Math.min(prev + Math.floor(Math.random() * 50), dailyGoal);
        localStorage.setItem('dailySteps', newSteps.toString());
        return newSteps;
      });
    }, 10000); // Update every 10 seconds

    return () => clearInterval(interval);
  }, []);

  return (
    <Card className="p-6 bg-gradient-to-br from-primary/10 to-secondary/10 border-primary/20">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="text-lg font-semibold text-foreground">Today's Activity</h3>
          <p className="text-sm text-muted-foreground">Keep moving towards your goal!</p>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4 mb-4">
        <div className="flex items-center gap-3 p-4 bg-background/50 rounded-lg">
          <div className="p-3 bg-primary/10 rounded-full">
            <Activity className="h-6 w-6 text-primary" />
          </div>
          <div>
            <p className="text-2xl font-bold text-foreground">{steps.toLocaleString()}</p>
            <p className="text-xs text-muted-foreground">Steps</p>
          </div>
        </div>

        <div className="flex items-center gap-3 p-4 bg-background/50 rounded-lg">
          <div className="p-3 bg-secondary/10 rounded-full">
            <Flame className="h-6 w-6 text-secondary" />
          </div>
          <div>
            <p className="text-2xl font-bold text-foreground">{calories}</p>
            <p className="text-xs text-muted-foreground">Calories</p>
          </div>
        </div>
      </div>

      <div className="space-y-2">
        <div className="flex justify-between text-sm">
          <span className="text-muted-foreground">Daily Goal Progress</span>
          <span className="font-medium text-foreground">{Math.round(progress)}%</span>
        </div>
        <Progress value={progress} className="h-2" />
        <p className="text-xs text-muted-foreground text-right">
          {dailyGoal - steps > 0 ? `${(dailyGoal - steps).toLocaleString()} steps to go` : 'Goal reached! 🎉'}
        </p>
      </div>
    </Card>
  );
};

export default StepCounter;
