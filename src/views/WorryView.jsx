/* P02-S03 고민 선택 (슬퍼요) */
import { useApp } from '../AppContext.js';
import { DATA } from '../data/data.js';
import View from '../components/View.jsx';
import TopBar from '../components/TopBar.jsx';

export default function WorryView() {
  const { setState, go } = useApp();

  const pick = (i) => {
    setState((s) => ({ ...s, worry: i }));
    go('note');
  };

  return (
    <View name="worry" tone="mood" label="고민 선택">
      <TopBar exit />
      <div className="worry">
        <h1 className="title title--25">오늘은 무슨 일이 있었나요?</h1>
        <div className="worry__list">
          {DATA.worries.map((w, i) => (
            <button key={w.text} className="worry-btn" onClick={() => pick(i)}>{w.text}</button>
          ))}
        </div>
        <p className="worry__counsel">혼자 힘들 땐 이야기해도 괜찮아요<br />청소년상담 1388 (문자·카톡 가능) · 정신건강 위기상담 1577-0199 (24시간)</p>
      </div>
    </View>
  );
}
