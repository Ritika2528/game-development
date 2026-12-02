/* ==========================================================================
   G0291 - CONSTRUCTION SITE SIMULATOR
   Animated Cartoon-3D HTML5 Canvas Site Renderer (100% ASCII-safe)
   ========================================================================== */

const SiteCanvas = (() => {
  let canvas = null;
  let ctx = null;
  let animTime = 0;
  let rafId = null;
  let stateGetter = null;
  let onZoneClick = null;
  let onMachineClick = null;
  let zoneHitboxes = [];
  let machineHitboxes = [];
  let sparks = [];

  function init(getStateFn, zoneClickCb, machineClickCb) {
    canvas = document.getElementById('siteCanvas');
    if (!canvas) return;
    ctx = canvas.getContext('2d');
    stateGetter = getStateFn;
    onZoneClick = zoneClickCb;
    onMachineClick = machineClickCb;

    resize();
    window.addEventListener('resize', resize);

    canvas.addEventListener('click', (e) => {
      const rect = canvas.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;

      for (const m of machineHitboxes) {
        if (x >= m.x && x <= m.x + m.w && y >= m.y && y <= m.y + m.h) {
          if (onMachineClick) onMachineClick(m.id);
          return;
        }
      }
      for (const z of zoneHitboxes) {
        if (x >= z.x && x <= z.x + z.w && y >= z.y && y <= z.y + z.h) {
          if (onZoneClick) onZoneClick(z.index);
          return;
        }
      }
    });

    if (!rafId) loop();
  }

  function resize() {
    if (!canvas || !canvas.parentElement) return;
    const w = canvas.parentElement.clientWidth || 640;
    const h = canvas.parentElement.clientHeight || 320;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    if (ctx) ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function spawnSpark(x, y, color = '#ffca28') {
    for (let i = 0; i < 10; i++) {
      sparks.push({
        x, y,
        vx: (Math.random() - 0.5) * 4,
        vy: -1 - Math.random() * 3.5,
        life: 1,
        color
      });
    }
  }

  function loop() {
    animTime += 0.016;
    draw();
    rafId = requestAnimationFrame(loop);
  }

  function roundedRect(x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  function drawCloud(x, y, scale = 1) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);
    ctx.fillStyle = 'rgba(255,255,255,0.88)';
    ctx.beginPath();
    ctx.arc(0, 0, 18, 0, Math.PI * 2);
    ctx.arc(20, -6, 22, 0, Math.PI * 2);
    ctx.arc(42, 0, 17, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawBackground(w, h, levelId) {
    const skyGrad = ctx.createLinearGradient(0, 0, 0, h * 0.72);
    if (levelId === 1) {
      skyGrad.addColorStop(0, '#38bdf8');
      skyGrad.addColorStop(1, '#bae6fd');
    } else if (levelId === 2) {
      skyGrad.addColorStop(0, '#2563eb');
      skyGrad.addColorStop(0.65, '#7dd3fc');
      skyGrad.addColorStop(1, '#fef08a');
    } else if (levelId === 3) {
      skyGrad.addColorStop(0, '#4f46e5');
      skyGrad.addColorStop(0.6, '#fb923c');
      skyGrad.addColorStop(1, '#fde047');
    } else {
      skyGrad.addColorStop(0, '#311042');
      skyGrad.addColorStop(0.48, '#db2777');
      skyGrad.addColorStop(1, '#fbbf24');
    }
    ctx.fillStyle = skyGrad;
    ctx.fillRect(0, 0, w, h);

    const sunX = levelId === 4 ? w * 0.82 : w * 0.14;
    const sunY = levelId === 4 ? h * 0.34 : h * 0.18;
    ctx.save();
    ctx.fillStyle = levelId === 4 ? 'rgba(255, 196, 61, 0.9)' : '#fde047';
    ctx.shadowColor = '#facc15';
    ctx.shadowBlur = 28;
    ctx.beginPath();
    ctx.arc(sunX, sunY, levelId === 3 ? 28 : 24, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    if (levelId === 4) {
      for (let i = 0; i < 14; i++) {
        const sx = ((i * 89) % w);
        const sy = ((i * 37) % (h * 0.35));
        const alpha = 0.4 + 0.5 * Math.sin(animTime * 3 + i);
        ctx.fillStyle = `rgba(255,255,255,${alpha})`;
        ctx.fillRect(sx, sy, 2.5, 2.5);
      }
    }

    const c1 = ((animTime * 14) % (w + 140)) - 70;
    const c2 = ((animTime * 9 + w * 0.5) % (w + 140)) - 70;
    drawCloud(c1, h * 0.16, 0.9);
    drawCloud(c2, h * 0.25, 0.72);

    const groundY = h * 0.72;
    if (levelId === 1) {
      ctx.fillStyle = '#86efac';
      ctx.beginPath();
      ctx.moveTo(0, groundY);
      ctx.quadraticCurveTo(w * 0.25, groundY - 45, w * 0.52, groundY);
      ctx.quadraticCurveTo(w * 0.8, groundY - 38, w, groundY - 8);
      ctx.lineTo(w, groundY + 10);
      ctx.lineTo(0, groundY + 10);
      ctx.fill();
    } else if (levelId === 2) {
      ctx.fillStyle = 'rgba(255,255,255,0.35)';
      [0.06, 0.16, 0.8, 0.9].forEach((px, idx) => {
        const bx = w * px;
        const bh = 38 + (idx % 2) * 18;
        ctx.fillRect(bx, groundY - bh, 36, bh);
        ctx.beginPath();
        ctx.moveTo(bx - 4, groundY - bh);
        ctx.lineTo(bx + 18, groundY - bh - 18);
        ctx.lineTo(bx + 40, groundY - bh);
        ctx.fill();
      });
    } else {
      ctx.fillStyle = levelId === 4 ? 'rgba(30, 15, 55, 0.48)' : 'rgba(55, 71, 115, 0.32)';
      const blds = [0.03, 0.1, 0.17, 0.78, 0.85, 0.92];
      blds.forEach((px, idx) => {
        const bh = 50 + ((idx * 29) % 65);
        ctx.fillRect(w * px, groundY - bh, 38, bh);
      });
    }

    const gGrad = ctx.createLinearGradient(0, groundY, 0, h);
    gGrad.addColorStop(0, levelId === 4 ? '#64748b' : '#84cc16');
    gGrad.addColorStop(0.22, '#ca8a04');
    gGrad.addColorStop(1, '#78350f');
    ctx.fillStyle = gGrad;
    ctx.fillRect(0, groundY, w, h - groundY);

    ctx.fillStyle = '#facc15';
    ctx.fillRect(0, groundY, w, 6);
    ctx.fillStyle = '#1e293b';
    for (let sx = 0; sx < w; sx += 26) {
      ctx.fillRect(sx, groundY, 13, 6);
    }

    // Pure English site badge
    ctx.fillStyle = 'rgba(15, 23, 42, 0.68)';
    roundedRect(10, 10, 196, 22, 11);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.font = '700 11px Fredoka, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(`SITE: ${stateGetter().level.bgLabel}`, 20, 25);
  }

  function drawWorkerSprite(x, y, worker, active) {
    ctx.save();
    const bob = active ? Math.abs(Math.sin(animTime * 8 + x)) * 5 : Math.sin(animTime * 2 + x) * 1.5;
    ctx.translate(x, y - bob);

    ctx.fillStyle = 'rgba(0,0,0,0.22)';
    ctx.beginPath();
    ctx.ellipse(0, 18 + bob, 13, 4, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = active ? '#ff7043' : '#64748b';
    roundedRect(-9, -4, 18, 19, 6);
    ctx.fill();
    ctx.fillStyle = '#fde047';
    ctx.fillRect(-8, 4, 16, 3);

    ctx.fillStyle = '#fed7aa';
    ctx.beginPath();
    ctx.arc(0, -11, 9, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#facc15';
    ctx.beginPath();
    ctx.arc(0, -14, 10, Math.PI, 0);
    ctx.fill();
    ctx.fillRect(-12, -15, 24, 3);

    if (active) {
      ctx.save();
      ctx.translate(9, 2);
      ctx.rotate(Math.sin(animTime * 11) * 0.8);
      ctx.fillStyle = '#92400e';
      ctx.fillRect(0, -10, 3, 12);
      ctx.fillStyle = '#cbd5e1';
      ctx.fillRect(-3, -13, 9, 4);
      ctx.restore();
    }

    ctx.fillStyle = 'rgba(15, 23, 42, 0.78)';
    roundedRect(-24, -36, 48, 14, 6);
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.font = '700 9px Nunito, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(worker.name.split(' ')[0], 0, -26);

    ctx.restore();
  }

  function drawExcavator(x, y, active) {
    ctx.save();
    const move = active ? Math.sin(animTime * 2) * 14 : 0;
    ctx.translate(x + move, y);

    ctx.fillStyle = '#1e293b';
    roundedRect(-28, 10, 56, 14, 7);
    ctx.fill();

    ctx.fillStyle = '#f59e0b';
    roundedRect(-22, -16, 36, 26, 6);
    ctx.fill();
    ctx.fillStyle = '#bae6fd';
    roundedRect(-16, -12, 18, 13, 3);
    ctx.fill();

    ctx.save();
    ctx.translate(12, -4);
    ctx.rotate(active ? -0.35 + Math.sin(animTime * 3.5) * 0.25 : -0.45);
    ctx.fillStyle = '#d97706';
    ctx.fillRect(0, -4, 34, 7);
    ctx.translate(32, 0);
    ctx.rotate(active ? 0.9 + Math.cos(animTime * 3.5) * 0.3 : 0.8);
    ctx.fillRect(0, -3, 24, 6);
    ctx.fillStyle = '#475569';
    ctx.beginPath();
    ctx.arc(24, 4, 8, 0, Math.PI);
    ctx.fill();
    ctx.restore();

    ctx.restore();
  }

  function drawMachineOnSite(mState, x, y, w, h) {
    machineHitboxes.push({ id: mState.id, x, y, w, h });
    ctx.save();
    const isBroken = mState.broken;
    const isRunning = mState.activeTimer > 0 && !isBroken;

    ctx.fillStyle = isBroken ? 'rgba(239, 68, 68, 0.22)' : isRunning ? 'rgba(56, 189, 248, 0.22)' : 'rgba(255,255,255,0.18)';
    roundedRect(x, y, w, h, 12);
    ctx.fill();

    if (mState.id === 'crane') {
      const cx = x + w * 0.45;
      const baseY = y + h - 8;
      ctx.fillStyle = '#f59e0b';
      ctx.fillRect(cx - 5, y + 18, 10, baseY - (y + 18));
      const swing = isRunning ? Math.sin(animTime * 2) * 10 : 0;
      ctx.fillStyle = '#fbbf24';
      ctx.fillRect(cx - 26, y + 16, 68, 7);
      const hookY = y + 32 + (isRunning ? Math.sin(animTime * 3) * 14 : 6);
      ctx.strokeStyle = '#1e293b';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(cx + 30 + swing * 0.4, y + 23);
      ctx.lineTo(cx + 30 + swing * 0.4, hookY);
      ctx.stroke();
      ctx.fillStyle = '#60a5fa';
      ctx.fillRect(cx + 18 + swing * 0.4, hookY, 24, 6);
    } else if (mState.id === 'mixer') {
      const mx = x + w * 0.5;
      const my = y + h * 0.55;
      ctx.fillStyle = '#334155';
      roundedRect(mx - 24, my + 12, 48, 10, 5);
      ctx.fill();
      ctx.save();
      ctx.translate(mx, my);
      if (isRunning) ctx.rotate(Math.sin(animTime * 12) * 0.14);
      ctx.fillStyle = '#fb923c';
      ctx.beginPath();
      ctx.ellipse(0, 0, 22, 16, -0.3, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fff';
      ctx.fillRect(-16, -3, 32, 5);
      ctx.restore();
    } else if (mState.id === 'truck') {
      const drive = isRunning ? Math.sin(animTime * 3) * 12 : 0;
      const tx = x + w * 0.5 + drive;
      const ty = y + h * 0.62;
      ctx.save();
      ctx.translate(tx - 6, ty);
      if (isRunning) ctx.rotate(-0.22);
      ctx.fillStyle = '#eab308';
      roundedRect(-20, -18, 28, 18, 4);
      ctx.fill();
      ctx.restore();
      ctx.fillStyle = '#ef4444';
      roundedRect(tx + 8, ty - 14, 16, 16, 4);
      ctx.fill();
      ctx.fillStyle = '#0f172a';
      ctx.beginPath();
      ctx.arc(tx - 14, ty + 6, 6, 0, Math.PI * 2);
      ctx.arc(tx + 14, ty + 6, 6, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.fillStyle = isBroken ? '#dc2626' : isRunning ? '#0284c7' : '#334155';
    roundedRect(x + 4, y + h - 18, w - 8, 16, 6);
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.font = '800 10px Nunito, sans-serif';
    ctx.textAlign = 'center';
    const label = isBroken ? 'REPAIR!' : isRunning ? `RUN ${Math.ceil(mState.activeTimer)}s` : `${mState.name.split(' ')[0]}`;
    ctx.fillText(label, x + w / 2, y + h - 6);
    ctx.restore();
  }

  function drawBuildingZones(w, h, state) {
    zoneHitboxes = [];
    const groundY = h * 0.72;
    const siteLeft = w * 0.22;
    const siteW = w * 0.56;
    const zones = state.zones;
    const lvlId = state.level.id;

    if (lvlId >= 3) {
      ctx.fillStyle = '#64748b';
      ctx.fillRect(siteLeft - 10, groundY - 12, siteW + 20, 14);
      ctx.fillStyle = '#e07a5f';
      ctx.fillRect(siteLeft, groundY - 82, siteW, 70);
      ctx.fillStyle = lvlId === 4 ? '#fef08a' : '#bae6fd';
      for (let i = 0; i < 4; i++) {
        roundedRect(siteLeft + 24 + i * (siteW / 4.2), groundY - 62, 28, 32, 4);
        ctx.fill();
      }
    }

    zones.forEach((z, idx) => {
      const pct = Math.min(1, z.progress / z.workNeeded);
      const slotW = siteW / zones.length;
      const zx = siteLeft + idx * slotW + 6;
      const zw = slotW - 12;
      let zy = groundY - 88;
      let zh = 88;

      if (lvlId === 1) {
        zy = groundY - 34;
        zh = 46;
        ctx.fillStyle = '#573619';
        roundedRect(zx, groundY - 14, zw, 22, 6);
        ctx.fill();
        if (pct > 0) {
          if (idx === 0) {
            ctx.fillStyle = '#d6d3d1';
            roundedRect(zx + 4, groundY - 12, (zw - 8) * pct, 18, 4);
            ctx.fill();
          } else if (idx === 1) {
            ctx.strokeStyle = '#38bdf8';
            ctx.lineWidth = 2.5;
            for (let gx = zx + 8; gx < zx + 8 + (zw - 16) * pct; gx += 12) {
              ctx.beginPath();
              ctx.moveTo(gx, groundY - 14);
              ctx.lineTo(gx, groundY + 4);
              ctx.stroke();
            }
          } else {
            ctx.fillStyle = '#94a3b8';
            roundedRect(zx + 2, groundY - 18 * pct, zw - 4, 20 * pct + 4, 4);
            ctx.fill();
          }
        }
      } else if (lvlId === 2) {
        ctx.fillStyle = '#64748b';
        ctx.fillRect(zx, groundY - 10, zw, 10);
        const wallH = 82 * pct;
        zy = groundY - 92;
        zh = 92;
        if (wallH > 2) {
          ctx.fillStyle = '#dc6843';
          ctx.fillRect(zx + 4, groundY - 10 - wallH, zw - 8, wallH);
          ctx.strokeStyle = 'rgba(255,255,255,0.45)';
          ctx.lineWidth = 1.5;
          for (let by = groundY - 18; by > groundY - 10 - wallH; by -= 12) {
            ctx.beginPath();
            ctx.moveTo(zx + 4, by);
            ctx.lineTo(zx + zw - 4, by);
            ctx.stroke();
          }
          if (pct > 0.45) {
            ctx.fillStyle = idx === 1 ? '#78350f' : '#bae6fd';
            const wx = zx + zw * 0.34;
            const wh = idx === 1 ? 36 : 24;
            roundedRect(wx, groundY - 10 - Math.min(wallH - 8, wh + 10), zw * 0.32, wh, 4);
            ctx.fill();
          }
        }
      } else if (lvlId === 3) {
        zy = groundY - 145;
        zh = 68;
        const roofTop = groundY - 82;
        if (idx === 0) {
          ctx.strokeStyle = '#38bdf8';
          ctx.lineWidth = 3.5;
          const th = 42 * pct;
          if (pct > 0.05) {
            ctx.beginPath();
            ctx.moveTo(siteLeft, roofTop);
            ctx.lineTo(siteLeft + siteW * 0.5, roofTop - th);
            ctx.lineTo(siteLeft + siteW, roofTop);
            ctx.stroke();
          }
        } else if (idx === 1) {
          ctx.fillStyle = '#94a3b8';
          ctx.fillRect(siteLeft - 4, roofTop - 10 * pct, siteW + 8, 12 * pct);
        } else {
          if (pct > 0.05) {
            ctx.fillStyle = '#ea580c';
            ctx.beginPath();
            ctx.moveTo(siteLeft - 10, roofTop);
            ctx.lineTo(siteLeft + siteW * 0.5, roofTop - 48 * pct);
            ctx.lineTo(siteLeft + siteW + 10, roofTop);
            ctx.closePath();
            ctx.fill();
            if (pct > 0.7) {
              ctx.fillStyle = '#1e3a8a';
              ctx.fillRect(siteLeft + siteW * 0.55, roofTop - 26, 36, 16);
            }
          }
        }
      } else {
        zy = groundY - 175;
        zh = 155;
        if (idx === 0) {
          const fh = 68 * pct;
          ctx.fillStyle = '#38bdf8';
          ctx.fillRect(siteLeft + 6, groundY - 82 - fh, siteW - 12, fh);
          ctx.fillStyle = '#fef08a';
          if (pct > 0.4) {
            for (let i = 0; i < 4; i++) {
              ctx.fillRect(siteLeft + 24 + i * (siteW / 4.2), groundY - 82 - fh + 14, 24, Math.min(26, fh * 0.45));
            }
          }
        } else if (idx === 1) {
          const ph = 42 * pct;
          ctx.fillStyle = '#f59e0b';
          ctx.beginPath();
          ctx.moveTo(siteLeft + 18, groundY - 150);
          ctx.lineTo(siteLeft + siteW * 0.5, groundY - 150 - ph);
          ctx.lineTo(siteLeft + siteW - 18, groundY - 150);
          ctx.closePath();
          ctx.fill();
          if (pct > 0.85) {
            ctx.strokeStyle = '#fde047';
            ctx.lineWidth = 4;
            ctx.beginPath();
            ctx.moveTo(siteLeft + siteW * 0.5, groundY - 192);
            ctx.lineTo(siteLeft + siteW * 0.5, groundY - 216);
            ctx.stroke();
          }
        } else {
          if (pct > 0.2) {
            ctx.fillStyle = '#78350f';
            ctx.fillRect(siteLeft - 42, groundY - 26, 8, 26);
            ctx.fillStyle = '#22c55e';
            ctx.beginPath();
            ctx.arc(siteLeft - 38, groundY - 34, 16 * pct, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = '#38bdf8';
            ctx.beginPath();
            ctx.ellipse(siteLeft + siteW + 38, groundY - 4, 22 * pct, 8, 0, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      }

      zoneHitboxes.push({ index: idx, x: zx, y: zy, w: zw, h: zh });

      if (state.draggingMaterial || state.selectedMaterial || state.selectedWorker) {
        ctx.save();
        ctx.strokeStyle = z.completed ? '#22c55e' : '#facc15';
        ctx.lineWidth = 2.5;
        ctx.setLineDash([6, 4]);
        roundedRect(zx, zy, zw, zh, 10);
        ctx.stroke();
        ctx.restore();
      }

      // Progress pill above zone (pure English text)
      const pillY = Math.max(36, zy - 22);
      ctx.save();
      ctx.fillStyle = z.completed ? '#16a34a' : 'rgba(15, 23, 42, 0.84)';
      roundedRect(zx + zw / 2 - 42, pillY, 84, 18, 9);
      ctx.fill();
      ctx.fillStyle = '#fff';
      ctx.font = '800 10px Nunito, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(`Z${idx + 1}: ${Math.round(pct * 100)}%`, zx + zw / 2, pillY + 12.5);
      ctx.restore();

      const assigned = state.hiredWorkers.filter((hw) => hw.assignedZone === idx);
      assigned.forEach((hw, wIdx) => {
        const wx = zx + 22 + wIdx * 28;
        const wy = groundY - 6;
        drawWorkerSprite(wx, wy, hw, !z.completed && hw.stamina > 5 && z.materialsMet);
      });
    });
  }

  function draw() {
    if (!ctx || !canvas || !stateGetter) return;
    const state = stateGetter();
    if (!state || !state.level) return;

    const w = canvas.clientWidth || 640;
    const h = canvas.clientHeight || 320;
    ctx.clearRect(0, 0, w, h);

    drawBackground(w, h, state.level.id);

    const groundY = h * 0.72;
    machineHitboxes = [];

    if (state.level.id <= 2) {
      const excActive = state.zones.some((z) => !z.completed && z.materialsMet);
      drawExcavator(w * 0.11, groundY - 12, excActive);
    }

    drawBuildingZones(w, h, state);

    const idleWorkers = state.hiredWorkers.filter((hw) => hw.assignedZone === null);
    idleWorkers.forEach((hw, idx) => {
      drawWorkerSprite(36 + idx * 34, groundY + 16, hw, false);
    });

    if (state.machines && state.machines.length > 0) {
      state.machines.forEach((m, idx) => {
        const mx = idx === 0 ? w * 0.03 : idx === 1 ? w * 0.81 : w * 0.81;
        const my = idx === 0 ? groundY - 98 : idx === 1 ? groundY - 76 : groundY + 2;
        drawMachineOnSite(m, mx, my, 92, 72);
      });
    }

    sparks.forEach((s) => {
      s.x += s.vx;
      s.y += s.vy;
      s.vy += 0.15;
      s.life -= 0.03;
      ctx.fillStyle = s.color;
      ctx.globalAlpha = Math.max(0, s.life);
      ctx.fillRect(s.x, s.y, 4, 4);
      ctx.globalAlpha = 1;
    });
    sparks = sparks.filter((s) => s.life > 0);
  }

  return { init, resize, spawnSpark };
})();
