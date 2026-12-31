import { useEffect } from 'react';
import { delay, http, HttpResponse } from 'msw';
import { expect } from 'storybook/test';
import preview from '../.storybook/preview';

const storyBReceivedUrls: string[] = [];

function Component({ label, triggerFollowUp }: { label: string; triggerFollowUp?: boolean }) {
  useEffect(() => {
    // Request 1 starts on mount; when it resolves, it triggers Request 2 (e.g. a chained query)
    void fetch('/api/step1?story=' + label)
      .then(() => {
        if (triggerFollowUp) {
          return fetch('/api/step2?story=' + label);
        }
      });
  }, [label, triggerFollowUp]);
  return <div>{label}</div>;
}

const meta = preview.meta({ component: Component });

export const StoryA = meta.story({
  args: { label: 'A', triggerFollowUp: true },
  beforeEach({ msw }) {
    msw.use(
      http.get('/api/step1', async () => {
        await delay(50);
        return HttpResponse.text('step1-A');
      }),
      http.get('/api/step2', () => HttpResponse.text('step2-A')),
    );
  },
});

export const StoryB = meta.story({
  args: { label: 'B', triggerFollowUp: false },
  beforeEach({ msw }) {
    msw.use(
      http.get('/api/step1', () => HttpResponse.text('step1-B')),
      http.get('/api/step2', ({ request }) => {
        storyBReceivedUrls.push(new URL(request.url).search);
        return HttpResponse.text('step2-B');
      }),
    );
  },
  play: async () => {
    await new Promise(r => setTimeout(r, 120));
    await expect(storyBReceivedUrls).toEqual([]);
  },
});
