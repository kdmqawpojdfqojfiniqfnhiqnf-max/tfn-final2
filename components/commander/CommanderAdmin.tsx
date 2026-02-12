'use client'

import { useState, useEffect, useCallback } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { Checkbox } from '@/components/ui/checkbox'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogDescription,
} from '@/components/ui/dialog'
import { Plus, Trash2, Edit3, RotateCcw, Shield, Crown } from 'lucide-react'
import {
  type LegendaryCommander,
  type WheelSeason,
  WHEEL_SEASON_LABELS,
  WHEEL_SEASON_ORDER,
  loadCommanders,
  saveCommanders,
  resetCommandersToDefaults,
  addCommander as addCmd,
  removeCommander as removeCmd,
  updateCommander as updateCmd,
} from '@/lib/engine/commanderData'

export function CommanderAdmin() {
  const [commanders, setCommanders] = useState<LegendaryCommander[]>([])
  const [loaded, setLoaded] = useState(false)

  // Dialog state
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null) // null = adding new
  const [formName, setFormName] = useState('')
  const [formSeasons, setFormSeasons] = useState<WheelSeason[]>([])

  // Confirm reset dialog
  const [confirmReset, setConfirmReset] = useState(false)

  // Filter by season
  const [filterSeason, setFilterSeason] = useState<WheelSeason | 'all'>('all')

  useEffect(() => {
    setCommanders(loadCommanders())
    setLoaded(true)
  }, [])

  const persist = useCallback((next: LegendaryCommander[]) => {
    setCommanders(next)
    saveCommanders(next)
  }, [])

  const openAddDialog = () => {
    setEditingId(null)
    setFormName('')
    setFormSeasons([])
    setDialogOpen(true)
  }

  const openEditDialog = (cmd: LegendaryCommander) => {
    setEditingId(cmd.id)
    setFormName(cmd.name)
    setFormSeasons([...cmd.seasons])
    setDialogOpen(true)
  }

  const toggleSeason = (season: WheelSeason) => {
    setFormSeasons((prev) =>
      prev.includes(season) ? prev.filter((s) => s !== season) : [...prev, season],
    )
  }

  const handleSave = () => {
    const name = formName.trim()
    if (!name || formSeasons.length === 0) return

    if (editingId) {
      persist(updateCmd(commanders, editingId, { name, seasons: formSeasons }))
    } else {
      persist(addCmd(commanders, name, formSeasons))
    }
    setDialogOpen(false)
  }

  const handleDelete = (id: string) => {
    persist(removeCmd(commanders, id))
  }

  const handleReset = () => {
    const defaults = resetCommandersToDefaults()
    setCommanders(defaults)
    setConfirmReset(false)
  }

  const filteredCommanders =
    filterSeason === 'all'
      ? commanders
      : commanders.filter((c) => c.seasons.includes(filterSeason))

  if (!loaded) return null

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2 text-base">
              <Shield className="h-4 w-4 text-primary" />
              Manage Legendary Commanders
            </CardTitle>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setConfirmReset(true)}
                className="gap-1 text-muted-foreground bg-transparent"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Reset
              </Button>
              <Button size="sm" onClick={openAddDialog} className="gap-1">
                <Plus className="h-3.5 w-3.5" />
                Add Commander
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-xs text-muted-foreground">
            Manage the legendary commanders used across the Commander Prep system.
            Changes here update the Wheel of Fortune availability tip and commander selection feedback everywhere.
          </p>

          {/* Season filter */}
          <div className="flex flex-wrap gap-1.5">
            <button
              onClick={() => setFilterSeason('all')}
              className={`rounded-md border px-2.5 py-1 text-xs font-medium transition-colors ${
                filterSeason === 'all'
                  ? 'border-primary bg-primary/15 text-primary'
                  : 'border-border bg-secondary text-muted-foreground hover:text-foreground'
              }`}
            >
              All ({commanders.length})
            </button>
            {WHEEL_SEASON_ORDER.map((season) => {
              const count = commanders.filter((c) => c.seasons.includes(season)).length
              return (
                <button
                  key={season}
                  onClick={() => setFilterSeason(season)}
                  className={`rounded-md border px-2.5 py-1 text-xs font-medium transition-colors ${
                    filterSeason === season
                      ? 'border-primary bg-primary/15 text-primary'
                      : 'border-border bg-secondary text-muted-foreground hover:text-foreground'
                  }`}
                >
                  {WHEEL_SEASON_LABELS[season]} ({count})
                </button>
              )
            })}
          </div>

          {/* Commander list */}
          {filteredCommanders.length === 0 ? (
            <div className="py-8 text-center">
              <Crown className="mx-auto h-8 w-8 text-muted-foreground/30 mb-2" />
              <p className="text-sm text-muted-foreground">
                {filterSeason === 'all'
                  ? 'No commanders added yet.'
                  : `No commanders assigned to ${WHEEL_SEASON_LABELS[filterSeason]}.`}
              </p>
            </div>
          ) : (
            <div className="rounded-lg border border-border overflow-hidden">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-secondary/50">
                    <th className="text-left px-3 py-2 text-xs font-semibold text-muted-foreground">Commander</th>
                    <th className="text-left px-3 py-2 text-xs font-semibold text-muted-foreground">Seasons</th>
                    <th className="text-right px-3 py-2 text-xs font-semibold text-muted-foreground w-24">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {filteredCommanders.map((cmd) => (
                    <tr key={cmd.id} className="group">
                      <td className="px-3 py-2.5">
                        <span className="font-medium text-foreground">{cmd.name}</span>
                      </td>
                      <td className="px-3 py-2.5">
                        <div className="flex flex-wrap gap-1">
                          {cmd.seasons
                            .sort((a, b) => WHEEL_SEASON_ORDER.indexOf(a) - WHEEL_SEASON_ORDER.indexOf(b))
                            .map((s) => (
                              <Badge key={s} variant="secondary" className="text-[10px] font-normal">
                                {WHEEL_SEASON_LABELS[s]}
                              </Badge>
                            ))}
                        </div>
                      </td>
                      <td className="px-3 py-2.5 text-right">
                        <div className="flex items-center justify-end gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => openEditDialog(cmd)}
                            className="h-7 w-7 p-0"
                          >
                            <Edit3 className="h-3.5 w-3.5" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleDelete(cmd.id)}
                            className="h-7 w-7 p-0 text-destructive hover:text-destructive"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          <p className="text-[10px] text-muted-foreground">
            {commanders.length} legendary commander{commanders.length !== 1 ? 's' : ''} total.
            Epic commanders are not managed here.
          </p>
        </CardContent>
      </Card>

      {/* Add / Edit Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editingId ? 'Edit Commander' : 'Add Commander'}</DialogTitle>
            <DialogDescription>
              {editingId
                ? 'Update the commander name or season assignments.'
                : 'Add a new legendary commander and assign which seasons they appear in.'}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-2">
              <Label className="text-sm">Commander Name</Label>
              <Input
                value={formName}
                onChange={(e) => setFormName(e.target.value)}
                placeholder="e.g. Guan Yu"
                autoFocus
              />
            </div>
            <div className="space-y-2">
              <Label className="text-sm">Wheel Seasons</Label>
              <p className="text-xs text-muted-foreground">
                Select the seasons where this commander appears on the Wheel of Fortune.
              </p>
              <div className="space-y-2">
                {WHEEL_SEASON_ORDER.map((season) => (
                  <label
                    key={season}
                    className="flex items-center gap-3 rounded-lg border border-border px-3 py-2 cursor-pointer hover:bg-secondary/50 transition-colors"
                  >
                    <Checkbox
                      checked={formSeasons.includes(season)}
                      onCheckedChange={() => toggleSeason(season)}
                    />
                    <span className="text-sm text-foreground">{WHEEL_SEASON_LABELS[season]}</span>
                  </label>
                ))}
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)} className="bg-transparent">
              Cancel
            </Button>
            <Button
              onClick={handleSave}
              disabled={!formName.trim() || formSeasons.length === 0}
            >
              {editingId ? 'Save Changes' : 'Add Commander'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Confirm Reset Dialog */}
      <Dialog open={confirmReset} onOpenChange={setConfirmReset}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Reset to Defaults?</DialogTitle>
            <DialogDescription>
              This will replace all custom commander data with the default list. This cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setConfirmReset(false)} className="bg-transparent">
              Cancel
            </Button>
            <Button variant="destructive" onClick={handleReset}>
              Reset to Defaults
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
