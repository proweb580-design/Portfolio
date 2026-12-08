import { create } from 'zustand'
import type { SkillId } from './data'

export type SectionId = 'hero' | 'skills' | 'projects' | 'contact'
export const SECTIONS: SectionId[] = ['hero', 'skills', 'projects', 'contact']

type State = {
  /** skill under the cursor / last pressed keycap; drives the big rotated label in the Skills section */
  activeSkill: SkillId | null
  setActiveSkill: (id: SkillId | null) => void
  /** section whose area covers the viewport center */
  section: SectionId
  setSection: (s: SectionId) => void
  /** true once the 3D scene has rendered its first frame (hides the preloader) */
  sceneReady: boolean
  setSceneReady: () => void
}

export const useStore = create<State>((set) => ({
  activeSkill: null,
  setActiveSkill: (activeSkill) => set({ activeSkill }),
  section: 'hero',
  setSection: (section) => set({ section }),
  sceneReady: false,
  setSceneReady: () => set({ sceneReady: true }),
}))
