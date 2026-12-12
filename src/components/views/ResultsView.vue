<script lang="ts" setup>
import type {ScoreRank} from '../../types/game'
import type {PresetTexts} from '../../types/preset'
import TpsSparkline from '../sections/TpsSparkline.vue'

defineProps<{
	score: number
	isSuspectedBot: boolean
	isNewRecord: boolean
	showScoringTiers: boolean
	showTpsBreakdown: boolean
	rank: ScoreRank
	texts: PresetTexts
	tapBuckets: number[]
	roundDurationSeconds: number
}>()
</script>

<template>
	<div class="screen results-screen">
		<div v-if="isSuspectedBot" class="badge bot-badge">{{ texts.botBadge }}</div>
		<div v-else-if="isNewRecord" class="badge">{{ texts.newRecordBadge }}</div>

		<div class="result-count">{{ score }}</div>

		<div v-if="showScoringTiers && !isSuspectedBot" class="rank-card">
			<div class="rank-title">{{ rank.title }}</div>
			<div class="rank-perk">{{ rank.perk }}</div>
		</div>

		<TpsSparkline
			v-if="showTpsBreakdown"
			:buckets="tapBuckets"
			:playtime="roundDurationSeconds"
			:total-score="score"
		/>
	</div>
</template>

<!--suppress CssUnresolvedCustomProperty -->
<style scoped>
.screen {
	flex-direction: column;
	align-items: center;
	gap: 18px;
	width: 100%;
	max-width: 440px;
	display: flex;
}

.result-count {
	letter-spacing: -5px;
	font-size: 88px;
	font-weight: 800;
	line-height: 1;
}

.badge {
	color: var(--accent-color, #009de0);
	text-transform: uppercase;
	letter-spacing: 1px;
	background: rgb(255, 255, 255);
	border-radius: 999px;
	padding: 6px 16px;
	font-size: 14px;
	font-weight: 700;
}

.bot-badge {
	background: #fef08a;
	color: #854d0e;
}

.rank-card {
	background: rgba(255, 255, 255, 0.16);
	border: 1px solid rgba(255, 255, 255, 0.28);
	border-radius: 16px;
	padding: 12px 16px;
	text-align: center;
	width: 100%;
}

.rank-title {
	font-size: 16px;
	font-weight: 800;
	margin-bottom: 2px;
}

.rank-perk {
	font-size: 13px;
	opacity: 0.9;
}
</style>
