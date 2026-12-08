import { existsSync } from 'node:fs';
import { join } from 'node:path';

// Select the replacement only when the actual uploaded image is available
// at static build time. Keep the current public-domain image otherwise.
export const hasAiWalkingLegs = existsSync(join(process.cwd(), 'public/images/crayfish-noir-ai.webp'));
export const walkingLegsImage = hasAiWalkingLegs
  ? {src:'/images/crayfish-noir-ai.webp',alt:'두 집게를 들어 올린 가재의 정면 흑백 하프톤 이미지',width:1536,height:1024}
  : {src:'/images/crayfish-shore-usfws-print.png',alt:'강가에 있는 가재의 등껍질과 걷는다리를 측면에서 보여주는 흑백 하프톤 사진',width:1600,height:1064};
