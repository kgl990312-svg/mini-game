/* P01 ① 홈 */
import { useApp } from '../AppContext.js';
import { asset } from '../lib/assets.js';
import { mallangTrimImg } from '../data/data.js';
import View from '../components/View.jsx';
import TopBar from '../components/TopBar.jsx';
import { CalendarIcon, MoodFace } from '../components/Icons.jsx';

const MOOD_BUTTONS = [
  { mood: 'angry', label: '화나요' },
  { mood: 'happy', label: '좋아요' },
  { mood: 'sad', label: '슬퍼요' }
];

export default function HomeView() {
  const { chooseMood, go } = useApp();

  return (
    <View name="home" tone="home" label="홈">
      <TopBar />
      <div className="home-intro">
        <h1 className="logo"><img className="logo__img" src={asset('common/logo.svg')} alt="기분말랑" width="188" height="40" /></h1>
        <p className="home-intro__sub">오늘 기분을 풀고, 입혀요</p>
        <div className="home-mallangs">
          <div className="home-mallangs__shadow" aria-hidden="true" />
          <img className="bob" src={mallangTrimImg('angry')} alt="화난 표정의 빨간 말랑이" width="92" />
          <img className="bob bob--2 home-mallangs__mid" src={mallangTrimImg('happy')} alt="웃는 표정의 노란 말랑이" width="116" />
          <img className="bob bob--3" src={mallangTrimImg('sad')} alt="슬픈 표정의 파란 말랑이" width="92" />
        </div>
      </div>
      <div className="home-mood">
        <h2 className="home-mood__q">오늘 기분은 어때요?</h2>
        <div className="home-mood__grid">
          {MOOD_BUTTONS.map(({ mood, label }) => (
            <button key={mood} className={`mood-btn mood-btn--${mood}`} onClick={(e) => chooseMood(mood, e.currentTarget)}>
              <MoodFace mood={mood} />
              {label}
            </button>
          ))}
        </div>
      </div>
      <div className="home-records">
        <button className="btn btn--secondary btn--icon" onClick={() => go('records')}>
          <CalendarIcon />
          기분 기록 보기
        </button>
      </div>
    </View>
  );
}
