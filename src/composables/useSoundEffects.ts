import {SoundEngine} from '../engines/soundEngine'

const sharedSoundEngine = new SoundEngine()

export function useSoundEffects() {
	return {
		playTapPop: (comboCount: number) => sharedSoundEngine.playTapPop(comboCount),
		playCountdownBeep: (isGo: boolean) => sharedSoundEngine.playCountdownBeep(isGo),
		playRecordFanfare: () => sharedSoundEngine.playRecordFanfare(),
	}
}
