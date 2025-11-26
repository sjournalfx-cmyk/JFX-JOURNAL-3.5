
"use client"

import * as React from "react"
import { Minus, Plus, DiscIcon, Loader2 } from "lucide-react"
import { Bar, BarChart, ResponsiveContainer } from "recharts"
import { Button } from "@/components/ui/button"
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
} from "@/components/ui/drawer"
import { Goal } from "@/lib/types"
import { formatCurrency } from "@/lib/trading-utils"
import { Input } from "./ui/input"
import { Label } from "./ui/label"

const data = [
  { goal: 400 }, { goal: 300 }, { goal: 200 }, { goal: 300 }, { goal: 200 },
  { goal: 278 }, { goal: 189 }, { goal: 239 }, { goal: 300 }, { goal: 200 },
  { goal: 278 }, { goal: 189 }, { goal: 349 },
]

interface GoalEditDrawerProps {
  isOpen: boolean
  onClose: () => void
  goal: Goal | null
  onSave: (data: {id?: string, name: string, target: number}) => void
  currency: string
  isProcessing: boolean
}

export default function GoalEditDrawer({ isOpen, onClose, goal, onSave, currency, isProcessing }: GoalEditDrawerProps) {
  const [name, setName] = React.useState('')
  const [target, setTarget] = React.useState(1000)
  const [isEditingTarget, setIsEditingTarget] = React.useState(false);

  React.useEffect(() => {
    if (isOpen) {
      if (goal) {
        setName(goal.name);
        setTarget(parseFloat(goal.target.replace(/[^0-9.-]+/g, "")) || 0);
      } else {
        setName('');
        setTarget(1000);
      }
      setIsEditingTarget(false); // Reset editing state on open
    }
  }, [goal, isOpen])

  function onClick(adjustment: number) {
    setTarget(Math.max(0, target + adjustment))
  }

  const handleSubmit = () => {
    if (name.trim()) {
      onSave({ id: goal?.id, name, target });
    }
  }

  const handleTargetKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      setIsEditingTarget(false);
    }
  };

  return (
    <Drawer open={isOpen} onOpenChange={onClose}>
      <DrawerContent>
        <div className="mx-auto w-full max-w-sm">
          <DrawerHeader>
            <DrawerTitle>{goal ? `Edit Goal: ${goal.name}` : 'Create New Goal'}</DrawerTitle>
            <DrawerDescription>{goal ? 'Adjust the name or target P/L.' : 'Set a clear, measurable target for your trading.'}</DrawerDescription>
          </DrawerHeader>
          <div className="p-4 space-y-4">
            <div>
              <Label htmlFor="goal-name" className="text-muted-foreground">Goal Name</Label>
              <Input
                id="goal-name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g., Reach $10,000"
                className="text-lg font-semibold"
              />
            </div>

            <div className="flex items-center justify-center space-x-2">
              <Button
                variant="outline"
                size="icon"
                className="h-8 w-8 shrink-0 rounded-full"
                onClick={() => onClick(-100)}
                disabled={target <= 0 || isProcessing}
              >
                <Minus className="h-4 w-4" />
                <span className="sr-only">Decrease</span>
              </Button>
              <div className="flex-1 text-center">
                {isEditingTarget ? (
                    <Input
                        type="number"
                        value={target}
                        onChange={(e) => setTarget(Number(e.target.value))}
                        onBlur={() => setIsEditingTarget(false)}
                        onKeyDown={handleTargetKeyDown}
                        className="text-5xl font-bold tracking-tighter h-auto text-center border-0 focus-visible:ring-0 focus-visible:ring-offset-0 p-0"
                        autoFocus
                    />
                ) : (
                    <button onClick={() => setIsEditingTarget(true)} className="w-full">
                        <div className="text-5xl font-bold tracking-tighter">
                            {formatCurrency(target, currency)}
                        </div>
                    </button>
                )}
                <div className="text-muted-foreground text-[0.70rem] uppercase">
                  Target P/L
                </div>
              </div>
              <Button
                variant="outline"
                size="icon"
                className="h-8 w-8 shrink-0 rounded-full"
                onClick={() => onClick(100)}
                disabled={isProcessing}
              >
                <Plus className="h-4 w-4" />
                <span className="sr-only">Increase</span>
              </Button>
            </div>
            <div className="mt-3 h-[120px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data}>
                  <Bar
                    dataKey="goal"
                    style={
                      {
                        fill: "hsl(var(--foreground))",
                        opacity: 0.9,
                      } as React.CSSProperties
                    }
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
          <DrawerFooter>
            <Button onClick={handleSubmit} disabled={!name.trim() || isProcessing}>
              {isProcessing ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <DiscIcon className="mr-2 h-4 w-4" />}
              {goal ? 'Save Changes' : 'Create Goal'}
            </Button>
            <DrawerClose asChild>
              <Button variant="outline" disabled={isProcessing}>Cancel</Button>
            </DrawerClose>
          </DrawerFooter>
        </div>
      </DrawerContent>
    </Drawer>
  )
}
