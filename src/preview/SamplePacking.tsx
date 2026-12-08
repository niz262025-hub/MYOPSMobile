import { useState } from 'react';
import { Button, Text, View } from 'react-native';
import { useLanguage } from '../language';
import { workspaceCopy } from './workspace-copy';
import { canFinishSamplePacking } from './workspace-tools';

export function SamplePacking({ onReady }: { onReady?: () => void } = {}) {
  const { locale } = useLanguage();
  const [state, setState] = useState<'waiting' | 'packing' | 'ready'>('waiting');
  const [packed, setPacked] = useState([false, false]);
  return <View style={{ gap: 8 }}>
    <Text>{workspaceCopy(locale, 'packing')}</Text>
    {state === 'waiting' && <Button title={workspaceCopy(locale, 'startPacking')} onPress={() => setState('packing')} />}
    {state === 'packing' && <>
      {packed.map((done, index) => <Button key={index}
        title={`${workspaceCopy(locale, 'item')} ${index + 1} · ${done ? '✓' : '○'}`}
        onPress={() => setPacked(previous => previous.map((value, position) => position === index ? !value : value))} />)}
      <Button title={workspaceCopy(locale, 'finishPacking')} disabled={!canFinishSamplePacking(packed)} onPress={() => { setState('ready'); onReady?.(); }} />
    </>}
    {state === 'ready' && <Text accessibilityLiveRegion="polite">{workspaceCopy(locale, 'ready')}</Text>}
  </View>;
}
