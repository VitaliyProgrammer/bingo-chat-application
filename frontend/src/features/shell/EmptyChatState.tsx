import mascotUrl from '../../assets/logo/mascot.webp';
import wordmarkUrl from '../../assets/logo/wordmark.webp';

export function EmptyChatState() {
  return (
    <div className="grid min-h-0 flex-1 place-items-center overflow-hidden p-7.5 text-center">
      <div className="grid max-w-[520px] justify-items-center gap-3.5">
        <img
          src={mascotUrl}
          alt=""
          width={799}
          height={368}
          className="h-auto w-[min(440px,80%)] mask-b-from-78% mask-b-to-100%"
        />
        <img
          src={wordmarkUrl}
          alt="BingoChat"
          width={964}
          height={240}
          className="relative h-13.5 w-auto drop-shadow-[0_4px_10px_rgba(0,0,0,0.3)]"
        />
        <h2 className="mt-1.5 mb-0 font-display text-heading font-semibold">
          Обери чат або почни нову розмову
        </h2>
        <p className="m-0 max-w-[40ch] text-muted">
          Повідомлення доставляються навіть тоді, коли сервер чи брокер на мить падають. Гусак за
          цим стежить.
        </p>
      </div>
    </div>
  );
}
