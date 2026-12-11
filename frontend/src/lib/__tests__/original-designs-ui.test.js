import { act } from 'react';
import { createRoot } from 'react-dom/client';
import { TextEncoder } from 'util';

// Router uses the standard Web API, absent in CRA's older jsdom environment.
global.TextEncoder = TextEncoder;
const App = require('@/App').default;

test('design route loads without PokeAPI or save changes and supports filters and family selection',async()=>{
  const previousAct=global.IS_REACT_ACT_ENVIRONMENT;
  global.IS_REACT_ACT_ENVIRONMENT=true;
  const fetchBefore=global.fetch;
  global.fetch=jest.fn(()=>Promise.reject(new Error('Design route must be local')));
  const sentinel=JSON.stringify({version:1,team:[1,4,7,25,133,143],totalWins:20});
  localStorage.setItem('arenadex.save.v1',sentinel);
  window.history.replaceState({},'', '/designs');
  const container=document.createElement('div');
  document.body.appendChild(container);
  const root=createRoot(container);
  try {
    await act(async()=>root.render(<App/>));
    expect(container.querySelector('[data-testid="design-count"]').textContent).toBe('150 / 150 species');
    const filters=container.querySelectorAll('.design-filters select');
    await act(async()=>{filters[0].value='water';filters[0].dispatchEvent(new Event('change',{bubbles:true}));});
    expect(container.querySelector('[data-testid="design-count"]').textContent).toBe('28 / 150 species');
    await act(async()=>{filters[1].value='legendary';filters[1].dispatchEvent(new Event('change',{bubbles:true}));});
    expect(container.querySelector('[data-testid="design-count"]').textContent).toBe('1 / 150 species');
    await act(async()=>container.querySelector('.design-row').click());
    expect(container.querySelector('[data-testid="design-selected"]').textContent).toBe('Bathyridge');
    await act(async()=>{filters[0].value='all';filters[0].dispatchEvent(new Event('change',{bubbles:true}));});
    await act(async()=>{filters[1].value='all';filters[1].dispatchEvent(new Event('change',{bubbles:true}));});
    expect(container.querySelector('[data-testid="design-count"]').textContent).toBe('150 / 150 species');
    await act(async()=>container.querySelector('.design-row').click());
    const branch=[...container.querySelectorAll('.design-family button')].find(b=>b.textContent.includes('Reedglider'));
    await act(async()=>branch.click());
    expect(container.querySelector('[data-testid="design-selected"]').textContent).toBe('Reedglider');
    const search=container.querySelector('input');
    await act(async()=>{
      Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(search,'limpet');
      search.dispatchEvent(new Event('input',{bubbles:true}));
    });
    expect(container.querySelector('[data-testid="design-count"]').textContent).toBe('3 / 150 species');
    expect(global.fetch).toHaveBeenCalledTimes(24);
    expect(global.fetch.mock.calls.every(([url])=>url.startsWith('/originals/v1/') && url.includes('.gif?v='))).toBe(true);
    expect(localStorage.getItem('arenadex.save.v1')).toBe(sentinel);
  } finally {
    await act(async()=>root.unmount());
    container.remove();
    global.fetch=fetchBefore;
    global.IS_REACT_ACT_ENVIRONMENT=previousAct;
    localStorage.removeItem('arenadex.save.v1');
  }
});
