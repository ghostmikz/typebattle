import React from 'react';
interface Props { message: string; }
export const Toast: React.FC<Props> = ({ message }) => (
  <div style={{
    position:'fixed', bottom:'24px', left:'50%', transform:'translateX(-50%)',
    zIndex:50, padding:'10px 20px', borderRadius:'3px', fontSize:'13px',
    background:'var(--surface)', border:'1px solid var(--red)',
    color:'#ff6633', boxShadow:'0 0 16px rgba(204,51,0,0.35)',
    animation:'fadeUp 0.25s ease-out',
    whiteSpace:'nowrap',
  }}>
    ⚠ {message}
  </div>
);
