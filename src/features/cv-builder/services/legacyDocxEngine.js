/**
 * Native Microsoft Word (.docx) OOXML Generator — Zero External Dependencies.
 * Builds a valid OpenXML ZIP archive with exact A4 dimensions (210x297mm),
 * English + Khmer Unicode font declarations, template-aware layouts,
 * embedded profile photo, and automatic Word page-break controls.
 */
(function () {
  const MM_TO_TWIPS = 56.692913;
  const A4_W_TWIPS = 11906; // 210mm
  const A4_H_TWIPS = 16838; // 297mm
  const MM_TO_EMU = 36000;

  /* ------------------------------------------------------------------------
     Minimal Spec-Compliant Store ZIP Builder (UTF-8 filenames + CRC32)
     ------------------------------------------------------------------------ */
  const CRC_TABLE = (() => {
    const tbl = new Uint32Array(256);
    for (let n = 0; n < 256; n++) {
      let c = n;
      for (let k = 0; k < 8; k++) {
        c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
      }
      tbl[n] = c >>> 0;
    }
    return tbl;
  })();

  function crc32(bytes) {
    let crc = 0xffffffff;
    for (let i = 0; i < bytes.length; i++) {
      crc = CRC_TABLE[(crc ^ bytes[i]) & 0xff] ^ (crc >>> 8);
    }
    return (crc ^ 0xffffffff) >>> 0;
  }

  function strToUtf8(str) {
    return new TextEncoder().encode(str);
  }

  function buildZip(entries) {
    // entries: [{ name: string, data: Uint8Array }]
    const localParts = [];
    const centralParts = [];
    let offset = 0;

    const now = new Date();
    const dosTime = ((now.getHours() << 11) | (now.getMinutes() << 5) | (now.getSeconds() >> 1)) & 0xffff;
    const dosDate = ((((now.getFullYear() - 1980) & 0x7f) << 9) | ((now.getMonth() + 1) << 5) | now.getDate()) & 0xffff;

    entries.forEach((entry) => {
      const nameBytes = strToUtf8(entry.name);
      const dataBytes = entry.data instanceof Uint8Array ? entry.data : strToUtf8(entry.data);
      const crc = crc32(dataBytes);
      const size = dataBytes.length;

      // Local File Header (30 bytes + name)
      const localHeader = new ArrayBuffer(30 + nameBytes.length);
      const lv = new DataView(localHeader);
      lv.setUint32(0, 0x04034b50, true); // signature
      lv.setUint16(4, 20, true); // version needed
      lv.setUint16(6, 0x0800, true); // UTF-8 flag
      lv.setUint16(8, 0, true); // compression: store
      lv.setUint16(10, dosTime, true);
      lv.setUint16(12, dosDate, true);
      lv.setUint32(14, crc, true);
      lv.setUint32(18, size, true);
      lv.setUint32(22, size, true);
      lv.setUint16(26, nameBytes.length, true);
      lv.setUint16(28, 0, true);
      new Uint8Array(localHeader, 30).set(nameBytes);

      localParts.push(new Uint8Array(localHeader), dataBytes);

      // Central Directory Header (46 bytes + name)
      const centralHeader = new ArrayBuffer(46 + nameBytes.length);
      const cv = new DataView(centralHeader);
      cv.setUint32(0, 0x02014b50, true);
      cv.setUint16(4, 20, true);
      cv.setUint16(6, 20, true);
      cv.setUint16(8, 0x0800, true);
      cv.setUint16(10, 0, true);
      cv.setUint16(12, dosTime, true);
      cv.setUint16(14, dosDate, true);
      cv.setUint32(16, crc, true);
      cv.setUint32(20, size, true);
      cv.setUint32(24, size, true);
      cv.setUint16(28, nameBytes.length, true);
      cv.setUint16(30, 0, true);
      cv.setUint16(32, 0, true);
      cv.setUint16(34, 0, true);
      cv.setUint16(36, 0, true);
      cv.setUint32(38, 0, true);
      cv.setUint32(42, offset, true);
      new Uint8Array(centralHeader, 46).set(nameBytes);

      centralParts.push(new Uint8Array(centralHeader));
      offset += localHeader.byteLength + size;
    });

    const centralSize = centralParts.reduce((sum, p) => sum + p.byteLength, 0);
    const eocd = new ArrayBuffer(22);
    const ev = new DataView(eocd);
    ev.setUint32(0, 0x06054b50, true);
    ev.setUint16(4, 0, true);
    ev.setUint16(6, 0, true);
    ev.setUint16(8, entries.length, true);
    ev.setUint16(10, entries.length, true);
    ev.setUint32(12, centralSize, true);
    ev.setUint32(16, offset, true);
    ev.setUint16(20, 0, true);

    return new Blob([...localParts, ...centralParts, new Uint8Array(eocd)], {
      type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
    });
  }

  /* ------------------------------------------------------------------------
     XML Escaping & Image Preparation
     ------------------------------------------------------------------------ */
  function xmlEsc(str) {
    if (str === null || str === undefined) return '';
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&apos;');
  }

  function cleanHex(hex, fallback) {
    const c = (hex || fallback || '1B365D').replace('#', '').trim();
    if (/^[0-9a-fA-F]{6}$/.test(c)) return c.toUpperCase();
    if (/^[0-9a-fA-F]{3}$/.test(c)) {
      return c
        .split('')
        .map((ch) => ch + ch)
        .join('')
        .toUpperCase();
    }
    return '1B365D';
  }

  function tintHex(hex) {
    const h = cleanHex(hex, '1B365D');
    const r = Math.round(255 * 0.94 + parseInt(h.slice(0, 2), 16) * 0.06);
    const g = Math.round(255 * 0.94 + parseInt(h.slice(2, 4), 16) * 0.06);
    const b = Math.round(255 * 0.94 + parseInt(h.slice(4, 6), 16) * 0.06);
    return [r, g, b].map((v) => v.toString(16).padStart(2, '0')).join('').toUpperCase();
  }

  async function loadPhotoAsJpeg(photoSrc) {
    if (!photoSrc) return null;
    try {
      const img = await new Promise((resolve, reject) => {
        const image = new Image();
        image.crossOrigin = 'anonymous';
        image.onload = () => resolve(image);
        image.onerror = reject;
        image.src = photoSrc;
      });

      const canvas = document.createElement('canvas');
      const maxDim = 480;
      const scale = Math.min(1, maxDim / Math.max(img.naturalWidth || 1, img.naturalHeight || 1));
      canvas.width = Math.max(1, Math.round((img.naturalWidth || 200) * scale));
      canvas.height = Math.max(1, Math.round((img.naturalHeight || 240) * scale));
      const ctx = canvas.getContext('2d');
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

      const dataUrl = canvas.toDataURL('image/jpeg', 0.92);
      const b64 = dataUrl.split(',')[1];
      const bin = atob(b64);
      const bytes = new Uint8Array(bin.length);
      for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
      return { bytes, width: canvas.width, height: canvas.height };
    } catch (err) {
      console.warn('DOCX photo embed skipped:', err);
      return null;
    }
  }

  function makeImageDrawingXml(relId, widthMm, heightMm, docPrId) {
    const cx = Math.round(widthMm * MM_TO_EMU);
    const cy = Math.round(heightMm * MM_TO_EMU);
    return `
      <w:r>
        <w:drawing>
          <wp:inline distT="0" distB="0" distL="0" distR="0"
            xmlns:wp="http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing">
            <wp:extent cx="${cx}" cy="${cy}"/>
            <wp:effectExtent l="0" t="0" r="0" b="0"/>
            <wp:docPr id="${docPrId}" name="ProfilePhoto"/>
            <wp:cNvGraphicFramePr>
              <a:graphicFrameLocks xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" noChangeAspect="1"/>
            </wp:cNvGraphicFramePr>
            <a:graphic xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main">
              <a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/picture">
                <pic:pic xmlns:pic="http://schemas.openxmlformats.org/drawingml/2006/picture">
                  <pic:nvPicPr>
                    <pic:cNvPr id="0" name="profile.jpg"/>
                    <pic:cNvPicPr/>
                  </pic:nvPicPr>
                  <pic:blipFill>
                    <a:blip r:embed="${relId}" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"/>
                    <a:stretch><a:fillRect/></a:stretch>
                  </pic:blipFill>
                  <pic:spPr>
                    <a:xfrm><a:off x="0" y="0"/><a:ext cx="${cx}" cy="${cy}"/></a:xfrm>
                    <a:prstGeom prst="rect"><a:avLst/></a:prstGeom>
                  </pic:spPr>
                </pic:pic>
              </a:graphicData>
            </a:graphic>
          </wp:inline>
        </w:drawing>
      </w:r>
    `;
  }

  /* ------------------------------------------------------------------------
     OOXML Paragraph & Run Helpers (with Khmer + English Font Attributes)
     ------------------------------------------------------------------------ */
  function createDocxBuilder(data, photoMeta) {
    const s = data.settings;
    const primary = cleanHex(s.themeColor, '1B365D');
    const tint = tintHex(primary);
    const borderHex = 'D5DDE8';
    const inkHex = '1E293B';
    const strongHex = '0F172A';
    const mutedHex = '526277';
    const fontPreset = window.CVTemplates.getFontPreset(s.fontPreset);
    const asciiFont = s.customFont?.family || fontPreset.wordAscii || 'Calibri';
    const khmerFont = s.customFont?.family || fontPreset.wordKhmer || 'Noto Sans Khmer';
    const baseHalfPt = Math.round((Number(s.fontSize) || 9.8) * 2);
    const lineRule = Math.round((Number(s.lineHeight) || 1.45) * 240);
    const templateId = s.template || 'modern-corporate';

    function run(text, opts = {}) {
      const sz = opts.sz || baseHalfPt;
      const color = opts.color || inkHex;
      const bold = opts.bold ? '<w:b/><w:bCs/>' : '';
      const italic = opts.italic ? '<w:i/><w:iCs/>' : '';
      const caps = opts.caps ? '<w:caps/>' : '';
      const fAscii = s.customFont?.family || opts.font || asciiFont;
      return `<w:r><w:rPr><w:rFonts w:ascii="${xmlEsc(fAscii)}" w:hAnsi="${xmlEsc(fAscii)}" w:eastAsia="${xmlEsc(
        khmerFont
      )}" w:cs="${xmlEsc(khmerFont)}"/>${bold}${italic}${caps}<w:color w:val="${color}"/><w:sz w:val="${sz}"/><w:szCs w:val="${sz}"/></w:rPr><w:t xml:space="preserve">${xmlEsc(
        text
      )}</w:t></w:r>`;
    }

    function para(runsXml, opts = {}) {
      const before = opts.before !== undefined ? opts.before : 0;
      const after = opts.after !== undefined ? opts.after : 60;
      const align = opts.align ? `<w:jc w:val="${opts.align}"/>` : '';
      const keepNext = opts.keepNext ? '<w:keepNext/>' : '';
      const keepLines = opts.keepLines ? '<w:keepLines/>' : '';
      const pBdr = opts.borderBottom
        ? `<w:pBdr><w:bottom w:val="${opts.borderStyle || 'single'}" w:sz="${opts.borderSz || 6}" w:space="3" w:color="${
            opts.borderColor || primary
          }"/></w:pBdr>`
        : opts.borderLeft
        ? `<w:pBdr><w:left w:val="single" w:sz="18" w:space="6" w:color="${opts.borderColor || primary}"/></w:pBdr>`
        : '';
      const shd = opts.fill ? `<w:shd w:val="clear" w:color="auto" w:fill="${opts.fill}"/>` : '';
      const ind = opts.indentLeft
        ? `<w:ind w:left="${opts.indentLeft}"${opts.hanging ? ` w:hanging="${opts.hanging}"` : ''}/>`
        : '';
      const tabs = opts.rightTab
        ? `<w:tabs><w:tab w:val="right" w:pos="${opts.rightTab}"/></w:tabs>`
        : '';
      return `<w:p><w:pPr>${keepNext}${keepLines}${pBdr}${shd}${tabs}<w:spacing w:before="${before}" w:after="${after}" w:line="${
        opts.line || lineRule
      }" w:lineRule="auto"/>${ind}${align}</w:pPr>${runsXml}</w:p>`;
    }

    function sectionHeading(title, compact, inverted) {
      const headFont =
        templateId === 'executive-professional' || templateId === 'harvard-classic' ? 'Georgia' : asciiFont;
      const sz = compact ? baseHalfPt + 1 : baseHalfPt + 3;
      const color = inverted ? 'FFFFFF' : primary;
      const bdrColor = inverted
        ? '7F97B8'
        : templateId === 'harvard-classic'
        ? strongHex
        : templateId === 'executive-professional'
        ? borderHex
        : primary;
      return para(run(title.toUpperCase(), { bold: true, color, sz, font: headFont }), {
        before: compact ? 150 : 190,
        after: compact ? 65 : 85,
        keepNext: true,
        borderBottom: true,
        borderSz: templateId === 'minimalist-ats' || templateId === 'harvard-classic' ? 8 : 6,
        borderColor: bdrColor
      });
    }

    function bulletPara(text, inverted) {
      return para(
        run('•  ', { bold: true, color: inverted ? 'FFFFFF' : primary, sz: baseHalfPt }) +
          run(text, { color: inverted ? 'EDF2F7' : inkHex, sz: baseHalfPt }),
        {
          before: 0,
          after: 42,
          indentLeft: 280,
          hanging: 180,
          keepLines: true
        }
      );
    }

    function renderSectionXml(sec, colWidthTwips, compact, inverted, skipHeading) {
      const out = [];
      const tabPos = Math.max(2400, colWidthTwips - 40);
      const cStrong = inverted ? 'FFFFFF' : strongHex;
      const cInk = inverted ? 'EDF2F7' : inkHex;
      const cPrimary = inverted ? 'FFFFFF' : primary;
      const cMuted = inverted ? 'CBD5E1' : mutedHex;
      const addHead = () => {
        if (!skipHeading) out.push(sectionHeading(sec.title, compact, inverted));
      };

      switch (sec.type) {
        case 'summary': {
          if (!data.summary || !data.summary.trim()) return '';
          addHead();
          out.push(
            para(run(data.summary.trim(), { color: cInk }), {
              after: 90,
              borderLeft: templateId === 'executive-professional',
              borderColor: primary
            })
          );
          break;
        }

        case 'experience': {
          const items = (data.experience || []).filter((e) => e.role || e.company || (e.bullets && e.bullets.length));
          if (!items.length) return '';
          addHead();
          items.forEach((item, idx) => {
            const titleRuns =
              run(item.role || '', { bold: true, color: cStrong, sz: baseHalfPt + 1 }) +
              (item.company
                ? run(' — ', { color: cMuted }) +
                  run(item.company, {
                    bold: true,
                    italic: templateId === 'harvard-classic',
                    color: templateId === 'harvard-classic' ? cInk : cPrimary
                  })
                : '') +
              (item.period ? `<w:r><w:tab/></w:r>${run(item.period, { bold: true, color: cMuted, sz: baseHalfPt - 2 })}` : '');
            out.push(
              para(titleRuns, {
                before: idx === 0 ? 20 : 120,
                after: 40,
                keepNext: true,
                rightTab: tabPos
              })
            );
            if (item.location) {
              out.push(para(run(item.location, { italic: true, color: cMuted, sz: baseHalfPt - 2 }), { after: 35, keepNext: true }));
            }
            (item.bullets || [])
              .filter((b) => b && b.trim())
              .forEach((b) => out.push(bulletPara(b.trim(), inverted)));
          });
          break;
        }

        case 'technicalSkills': {
          const groups = (data.technicalSkills || []).filter((g) => g.category || (g.items && g.items.length));
          if (!groups.length) return '';
          addHead();
          groups.forEach((g) => {
            const items = (g.items || []).map((x) => x.trim()).filter(Boolean);
            const r =
              run(`${g.category}: `, { bold: true, color: cStrong, sz: compact ? baseHalfPt - 1 : baseHalfPt }) +
              run(items.join(' • '), { color: cInk, sz: compact ? baseHalfPt - 1 : baseHalfPt });
            out.push(para(r, { after: 55, keepLines: true }));
          });
          break;
        }

        case 'professionalSkills': {
          const skills = (data.professionalSkills || []).map((x) => x.trim()).filter(Boolean);
          if (!skills.length) return '';
          addHead();
          if (compact) {
            skills.forEach((sk) => out.push(bulletPara(sk, inverted)));
          } else {
            out.push(para(run(skills.join('  •  '), { color: cInk }), { after: 75 }));
          }
          break;
        }

        case 'projects': {
          const projects = (data.projects || []).filter((p) => p.title || p.description);
          if (!projects.length) return '';
          addHead();
          projects.forEach((p, idx) => {
            const headerRuns =
              run(p.title || '', { bold: true, color: cStrong, sz: baseHalfPt + 1 }) +
              (p.organization ? run(' | ', { color: cMuted }) + run(p.organization, { bold: true, color: cPrimary }) : '') +
              (p.period ? `<w:r><w:tab/></w:r>${run(p.period, { bold: true, color: cMuted, sz: baseHalfPt - 2 })}` : '');
            out.push(para(headerRuns, { before: idx === 0 ? 20 : 100, after: 30, keepNext: true, rightTab: tabPos }));
            if (p.technologies) {
              out.push(para(run(p.technologies, { bold: true, color: cPrimary, sz: baseHalfPt - 2 }), { after: 35, keepNext: true }));
            }
            if (p.description) {
              out.push(para(run(p.description, { color: cInk }), { after: 55, keepLines: true }));
            }
            if (p.link) {
              out.push(para(run(p.link, { color: cMuted, sz: baseHalfPt - 2 }), { after: 50 }));
            }
          });
          break;
        }

        case 'education': {
          const items = (data.education || []).filter((e) => e.degree || e.institution);
          if (!items.length) return '';
          addHead();
          items.forEach((e, idx) => {
            if (compact) {
              out.push(para(run(e.degree || '', { bold: true, color: cStrong, sz: baseHalfPt }), { before: idx === 0 ? 15 : 85, after: 20, keepNext: true }));
              if (e.institution) {
                out.push(para(run(e.institution, { bold: true, color: cPrimary, sz: baseHalfPt - 1 }), { after: 18, keepNext: true }));
              }
              if (e.period) {
                out.push(para(run(e.period, { color: cMuted, sz: baseHalfPt - 2 }), { after: 35 }));
              }
            } else {
              const r =
                run(e.degree || '', { bold: true, color: cStrong, sz: baseHalfPt + 1 }) +
                (e.institution ? run(' — ', { color: cMuted }) + run(e.institution, { bold: true, color: cPrimary }) : '') +
                (e.period ? `<w:r><w:tab/></w:r>${run(e.period, { bold: true, color: cMuted, sz: baseHalfPt - 2 })}` : '');
              out.push(para(r, { before: idx === 0 ? 20 : 80, after: 35, keepNext: Boolean(e.details), rightTab: tabPos }));
            }
            if (e.details) {
              out.push(para(run(e.details, { color: cMuted, sz: baseHalfPt - 1 }), { after: 45 }));
            }
          });
          break;
        }

        case 'certifications': {
          const items = (data.certifications || []).filter((c) => c.title || c.issuer);
          if (!items.length) return '';
          addHead();
          items.forEach((c, idx) => {
            if (compact) {
              out.push(para(run(c.title || '', { bold: true, color: cStrong, sz: baseHalfPt - 1 }), { before: idx === 0 ? 15 : 70, after: 15, keepNext: true }));
              const sub = [c.issuer, c.period].filter(Boolean).join(' • ');
              if (sub) out.push(para(run(sub, { color: cMuted, sz: baseHalfPt - 2 }), { after: 20 }));
            } else {
              const r =
                run(c.title || '', { bold: true, color: cStrong }) +
                (c.issuer ? run(' — ', { color: cMuted }) + run(c.issuer, { color: cPrimary, bold: true }) : '') +
                (c.period ? `<w:r><w:tab/></w:r>${run(c.period, { bold: true, color: cMuted, sz: baseHalfPt - 2 })}` : '');
              out.push(para(r, { before: idx === 0 ? 15 : 70, after: 25, keepNext: Boolean(c.details), rightTab: tabPos }));
            }
            if (c.details) {
              out.push(para(run(c.details, { color: cMuted, sz: baseHalfPt - 2 }), { after: 45 }));
            }
          });
          break;
        }

        case 'languages': {
          const langs = (data.languages || []).filter((l) => l.name);
          if (!langs.length) return '';
          addHead();
          langs.forEach((l) => {
            const r =
              run(l.name, { bold: true, color: cStrong }) +
              (l.proficiency ? run(` — ${l.proficiency}`, { color: cMuted }) : '');
            out.push(para(r, { after: 40 }));
          });
          break;
        }

        case 'references': {
          const ref = data.references || { mode: 'on-request', note: 'Available upon request.', items: [] };
          if (ref.mode === 'list' && ref.items && ref.items.length) {
            addHead();
            ref.items.forEach((r) => {
              out.push(para(run(r.name || '', { bold: true, color: cStrong }), { after: 15, keepNext: true }));
              const meta = [r.title, r.contact].filter(Boolean).join(' | ');
              if (meta) out.push(para(run(meta, { color: cMuted, sz: baseHalfPt - 1 }), { after: 55 }));
            });
          } else if (ref.note && ref.note.trim()) {
            addHead();
            out.push(para(run(ref.note.trim(), { italic: true, color: cMuted }), { after: 60 }));
          }
          break;
        }

        case 'custom': {
          const custom = (data.customSections && data.customSections[sec.id]) || { content: '', bullets: [] };
          const hasText = custom.content && custom.content.trim();
          const bullets = (custom.bullets || []).filter((b) => b && b.trim());
          if (!hasText && !bullets.length) return '';
          addHead();
          if (hasText) {
            custom.content
              .trim()
              .split(/\r?\n/)
              .forEach((line) => out.push(para(run(line, { color: cInk }), { after: 45 })));
          }
          bullets.forEach((b) => out.push(bulletPara(b.trim(), inverted)));
          break;
        }

        default:
          break;
      }

      return out.join('');
    }

    const contacts = window.CVTemplates.getContactList(data.personal);
    const contactText = contacts
      .map((c) => {
        const prefix = c.key === 'linkedin' ? 'LinkedIn: ' : c.key === 'github' ? 'GitHub: ' : '';
        return `${prefix}${c.value}`;
      })
      .join('   |   ');

    const marginTwips = Math.round((Number(s.pageMargin) || 15) * MM_TO_TWIPS);
    const contentWidthTwips = A4_W_TWIPS - marginTwips * 2;
    const hasPhoto = Boolean(s.showPhoto && photoMeta);

    function photoRun(widthMm) {
      if (!hasPhoto) return '';
      const ratio = photoMeta.height / Math.max(1, photoMeta.width);
      const heightMm = Math.min(widthMm * 1.4, Math.max(widthMm * 0.85, widthMm * ratio));
      return makeImageDrawingXml('rIdPhoto', widthMm, heightMm, 1);
    }

    let bodyContent = '';
    const visibleSections = (data.sectionsOrder || []).filter((sec) => sec.visible);

    if (templateId === 'elegant-two-column' || templateId === 'navy-sidebar' || templateId === 'right-sidebar') {
      const isDarkSide = templateId === 'navy-sidebar';
      const isRightSide = templateId === 'right-sidebar';
      const sideW = Math.round(contentWidthTwips * 0.33);
      const mainW = contentWidthTwips - sideW;
      const sidebarTypes = new Set(['technicalSkills', 'professionalSkills', 'education', 'certifications', 'languages', 'references']);

      const sideParts = [];
      const mainParts = [];

      if (hasPhoto) {
        sideParts.push(para(photoRun(29), { align: 'center', after: 140 }));
      }
      sideParts.push(sectionHeading('Contact', true, isDarkSide));
      contacts.forEach((c) => {
        sideParts.push(
          para(
            run(`${c.label}: `, { bold: true, color: isDarkSide ? 'FFFFFF' : primary, sz: baseHalfPt - 2 }) +
              run(c.value, { color: isDarkSide ? 'EDF2F7' : inkHex, sz: baseHalfPt - 2 }),
            { after: 40 }
          )
        );
      });

      mainParts.push(
        para(run((data.personal.fullName || '').toUpperCase(), { bold: true, color: isRightSide ? strongHex : primary, sz: 40 }), { after: 35 })
      );
      mainParts.push(
        para(run((data.personal.jobTitle || '').toUpperCase(), { bold: true, color: isRightSide ? primary : mutedHex, sz: 21 }), {
          after: 140,
          borderBottom: true,
          borderSz: 12,
          borderColor: primary
        })
      );

      visibleSections.forEach((sec) => {
        const isSide = sec.placement === 'sidebar' || (!sec.placement && sidebarTypes.has(sec.type));
        if (isSide) {
          sideParts.push(renderSectionXml(sec, sideW - 300, true, isDarkSide, false));
        } else {
          mainParts.push(renderSectionXml(sec, mainW - 300, false, false, false));
        }
      });

      const sideCell = `
        <w:tc>
          <w:tcPr>
            <w:tcW w:w="${sideW}" w:type="dxa"/>
            <w:shd w:val="clear" w:color="auto" w:fill="${isDarkSide ? primary : tint}"/>
            <w:tcMar><w:top w:w="180" w:type="dxa"/><w:left w:w="180" w:type="dxa"/><w:bottom w:w="180" w:type="dxa"/><w:right w:w="180" w:type="dxa"/></w:tcMar>
          </w:tcPr>
          ${sideParts.join('') || para('')}
        </w:tc>`;

      const mainCell = `
        <w:tc>
          <w:tcPr>
            <w:tcW w:w="${mainW}" w:type="dxa"/>
            <w:tcMar><w:top w:w="120" w:type="dxa"/><w:left w:w="${isRightSide ? 60 : 240}" w:type="dxa"/><w:bottom w:w="120" w:type="dxa"/><w:right w:w="${
              isRightSide ? 240 : 60
            }" w:type="dxa"/></w:tcMar>
          </w:tcPr>
          ${mainParts.join('') || para('')}
        </w:tc>`;

      bodyContent = `
        <w:tbl>
          <w:tblPr>
            <w:tblW w:w="${contentWidthTwips}" w:type="dxa"/>
            <w:tblBorders>
              <w:top w:val="none"/><w:left w:val="none"/><w:bottom w:val="none"/><w:right w:val="none"/><w:insideH w:val="none"/>
              <w:insideV w:val="${isDarkSide ? 'none' : 'single'}" w:sz="4" w:space="0" w:color="${borderHex}"/>
            </w:tblBorders>
          </w:tblPr>
          <w:tblGrid>
            <w:gridCol w:w="${isRightSide ? mainW : sideW}"/>
            <w:gridCol w:w="${isRightSide ? sideW : mainW}"/>
          </w:tblGrid>
          <w:tr>
            ${isRightSide ? mainCell + sideCell : sideCell + mainCell}
          </w:tr>
        </w:tbl>
      `;
    } else if (templateId === 'swiss-clean-grid') {
      const railW = Math.round(contentWidthTwips * 0.25);
      const bodyW = contentWidthTwips - railW;
      const photoW = hasPhoto ? 1750 : 0;
      const midW = bodyW - photoW;

      const headerTbl = `
        <w:tbl>
          <w:tblPr>
            <w:tblW w:w="${contentWidthTwips}" w:type="dxa"/>
            <w:tblBorders><w:top w:val="none"/><w:left w:val="none"/><w:right w:val="none"/><w:insideH w:val="none"/><w:insideV w:val="none"/>
              <w:bottom w:val="single" w:sz="16" w:space="0" w:color="${primary}"/></w:tblBorders>
          </w:tblPr>
          <w:tblGrid>
            <w:gridCol w:w="${railW}"/><w:gridCol w:w="${midW}"/>${hasPhoto ? `<w:gridCol w:w="${photoW}"/>` : ''}
          </w:tblGrid>
          <w:tr>
            <w:trPr><w:cantSplit/></w:trPr>
            <w:tc><w:tcPr><w:tcW w:w="${railW}" w:type="dxa"/><w:tcMar><w:bottom w:w="140" w:type="dxa"/></w:tcMar></w:tcPr>
              ${para(run('CURRICULUM VITAE', { bold: true, color: primary, sz: baseHalfPt - 2 }), { after: 0 })}
            </w:tc>
            <w:tc><w:tcPr><w:tcW w:w="${midW}" w:type="dxa"/><w:tcMar><w:bottom w:w="140" w:type="dxa"/></w:tcMar></w:tcPr>
              ${para(run(data.personal.fullName || '', { bold: true, color: strongHex, sz: 40 }), { after: 30 })}
              ${para(run(data.personal.jobTitle || '', { bold: true, color: primary, sz: 21 }), { after: 65 })}
              ${para(run(contactText, { color: mutedHex, sz: baseHalfPt - 2 }), { after: 0 })}
            </w:tc>
            ${
              hasPhoto
                ? `<w:tc><w:tcPr><w:tcW w:w="${photoW}" w:type="dxa"/><w:tcMar><w:bottom w:w="140" w:type="dxa"/></w:tcMar></w:tcPr>${para(
                    photoRun(21),
                    { align: 'right', after: 0 }
                  )}</w:tc>`
                : ''
            }
          </w:tr>
        </w:tbl>
      `;

      const rowsXml = visibleSections
        .map((sec) => {
          const inner = renderSectionXml(sec, bodyW - 140, false, false, true);
          if (!inner) return '';
          return `
            <w:tr>
              <w:tc><w:tcPr><w:tcW w:w="${railW}" w:type="dxa"/><w:tcMar><w:top w:w="120" w:type="dxa"/><w:bottom w:w="100" w:type="dxa"/><w:right w:w="160" w:type="dxa"/></w:tcMar></w:tcPr>
                ${para(run(sec.title.toUpperCase(), { bold: true, color: primary, sz: baseHalfPt - 1 }), { after: 0, keepNext: true })}
              </w:tc>
              <w:tc><w:tcPr><w:tcW w:w="${bodyW}" w:type="dxa"/><w:tcMar><w:top w:w="110" w:type="dxa"/><w:bottom w:w="100" w:type="dxa"/></w:tcMar></w:tcPr>
                ${inner}
              </w:tc>
            </w:tr>`;
        })
        .join('');

      bodyContent =
        headerTbl +
        `<w:tbl>
          <w:tblPr>
            <w:tblW w:w="${contentWidthTwips}" w:type="dxa"/>
            <w:tblBorders><w:top w:val="none"/><w:left w:val="none"/><w:bottom w:val="none"/><w:right w:val="none"/><w:insideV w:val="none"/>
              <w:insideH w:val="single" w:sz="4" w:space="0" w:color="${borderHex}"/></w:tblBorders>
          </w:tblPr>
          <w:tblGrid><w:gridCol w:w="${railW}"/><w:gridCol w:w="${bodyW}"/></w:tblGrid>
          ${rowsXml}
        </w:tbl>`;
    } else if (templateId === 'harvard-classic') {
      const headerXml =
        para(run((data.personal.fullName || '').toUpperCase(), { bold: true, color: strongHex, sz: 40, font: 'Georgia' }), {
          align: 'center',
          after: 30
        }) +
        para(run(data.personal.jobTitle || '', { bold: true, color: primary, sz: 21 }), { align: 'center', after: 55 }) +
        para(run(contactText.replace(/\s+\|\s+/g, '   •   '), { color: mutedHex, sz: baseHalfPt - 2 }), {
          align: 'center',
          after: 120,
          borderBottom: true,
          borderSz: 12,
          borderColor: strongHex
        });
      bodyContent = headerXml + visibleSections.map((sec) => renderSectionXml(sec, contentWidthTwips, false)).join('');
    } else if (templateId === 'modern-corporate') {
      const photoColW = hasPhoto ? 1950 : 0;
      const textColW = contentWidthTwips - photoColW;
      const headerTbl = `
        <w:tbl>
          <w:tblPr>
            <w:tblW w:w="${contentWidthTwips}" w:type="dxa"/>
            <w:tblBorders><w:top w:val="none"/><w:left w:val="none"/><w:bottom w:val="none"/><w:right w:val="none"/><w:insideH w:val="none"/><w:insideV w:val="none"/></w:tblBorders>
          </w:tblPr>
          <w:tblGrid>
            <w:gridCol w:w="${textColW}"/>
            ${hasPhoto ? `<w:gridCol w:w="${photoColW}"/>` : ''}
          </w:tblGrid>
          <w:tr>
            <w:trPr><w:cantSplit/></w:trPr>
            <w:tc>
              <w:tcPr>
                <w:tcW w:w="${textColW}" w:type="dxa"/>
                <w:vAlign w:val="center"/>
                <w:shd w:val="clear" w:color="auto" w:fill="${primary}"/>
                <w:tcMar><w:top w:w="220" w:type="dxa"/><w:left w:w="240" w:type="dxa"/><w:bottom w:w="220" w:type="dxa"/><w:right w:w="180" w:type="dxa"/></w:tcMar>
              </w:tcPr>
              ${para(run((data.personal.fullName || '').toUpperCase(), { bold: true, color: 'FFFFFF', sz: 42 }), { after: 55 })}
              ${para(run((data.personal.jobTitle || '').toUpperCase(), { color: 'E2E8F0', sz: 21 }), { after: 0 })}
            </w:tc>
            ${
              hasPhoto
                ? `<w:tc>
                    <w:tcPr>
                      <w:tcW w:w="${photoColW}" w:type="dxa"/>
                      <w:vAlign w:val="center"/>
                      <w:shd w:val="clear" w:color="auto" w:fill="${primary}"/>
                      <w:tcMar><w:top w:w="140" w:type="dxa"/><w:left w:w="80" w:type="dxa"/><w:bottom w:w="140" w:type="dxa"/><w:right w:w="180" w:type="dxa"/></w:tcMar>
                    </w:tcPr>
                    ${para(photoRun(23), { align: 'right', after: 0 })}
                  </w:tc>`
                : ''
            }
          </w:tr>
          <w:tr>
            <w:trPr><w:cantSplit/></w:trPr>
            <w:tc>
              <w:tcPr>
                ${hasPhoto ? '<w:gridSpan w:val="2"/>' : ''}
                <w:tcW w:w="${contentWidthTwips}" w:type="dxa"/>
                <w:shd w:val="clear" w:color="auto" w:fill="${tint}"/>
                <w:tcBorders><w:bottom w:val="single" w:sz="6" w:space="0" w:color="${borderHex}"/></w:tcBorders>
                <w:tcMar><w:top w:w="110" w:type="dxa"/><w:left w:w="240" w:type="dxa"/><w:bottom w:w="110" w:type="dxa"/><w:right w:w="240" w:type="dxa"/></w:tcMar>
              </w:tcPr>
              ${para(run(contactText, { color: inkHex, sz: baseHalfPt - 2 }), { after: 0 })}
            </w:tc>
          </w:tr>
        </w:tbl>
      `;

      bodyContent = headerTbl + visibleSections.map((sec) => renderSectionXml(sec, contentWidthTwips, false)).join('');
    } else if (templateId === 'minimalist-ats') {
      // Strictly single-column, pure ATS-safe paragraphs (or clean right photo only when enabled)
      let headerXml = '';
      if (hasPhoto) {
        const photoW = 1750;
        const leftW = contentWidthTwips - photoW;
        headerXml = `
          <w:tbl>
            <w:tblPr><w:tblW w:w="${contentWidthTwips}" w:type="dxa"/><w:tblBorders><w:top w:val="none"/><w:left w:val="none"/><w:bottom w:val="single" w:sz="12" w:space="0" w:color="${primary}"/><w:right w:val="none"/><w:insideH w:val="none"/><w:insideV w:val="none"/></w:tblBorders></w:tblPr>
            <w:tblGrid><w:gridCol w:w="${leftW}"/><w:gridCol w:w="${photoW}"/></w:tblGrid>
            <w:tr>
              <w:trPr><w:cantSplit/></w:trPr>
              <w:tc><w:tcPr><w:tcW w:w="${leftW}" w:type="dxa"/><w:tcMar><w:bottom w:w="100" w:type="dxa"/></w:tcMar></w:tcPr>
                ${para(run(data.personal.fullName || '', { bold: true, color: primary, sz: 38 }), { after: 30 })}
                ${para(run(data.personal.jobTitle || '', { bold: true, color: strongHex, sz: 22 }), { after: 60 })}
                ${para(run(contactText, { color: mutedHex, sz: baseHalfPt - 2 }), { after: 20 })}
              </w:tc>
              <w:tc><w:tcPr><w:tcW w:w="${photoW}" w:type="dxa"/><w:tcMar><w:bottom w:w="100" w:type="dxa"/></w:tcMar></w:tcPr>
                ${para(photoRun(21), { align: 'right', after: 0 })}
              </w:tc>
            </w:tr>
          </w:tbl>
        `;
      } else {
        headerXml =
          para(run(data.personal.fullName || '', { bold: true, color: primary, sz: 38 }), { after: 30 }) +
          para(run(data.personal.jobTitle || '', { bold: true, color: strongHex, sz: 22 }), { after: 55 }) +
          para(run(contactText, { color: mutedHex, sz: baseHalfPt - 2 }), {
            after: 120,
            borderBottom: true,
            borderSz: 12,
            borderColor: primary
          });
      }
      bodyContent = headerXml + visibleSections.map((sec) => renderSectionXml(sec, contentWidthTwips, false)).join('');
    } else {
      // Software Engineer & Executive Professional headers
      const isExec = templateId === 'executive-professional';
      const headFont = isExec ? 'Georgia' : asciiFont;
      const borderStyle = isExec ? 'double' : 'single';
      const photoW = hasPhoto ? 1850 : 0;
      const leftW = contentWidthTwips - photoW;

      const headerXml = hasPhoto
        ? `
          <w:tbl>
            <w:tblPr>
              <w:tblW w:w="${contentWidthTwips}" w:type="dxa"/>
              <w:tblBorders>
                <w:top w:val="${isExec ? 'none' : 'single'}" w:sz="24" w:space="0" w:color="${primary}"/>
                <w:left w:val="none"/><w:right w:val="none"/><w:insideH w:val="none"/><w:insideV w:val="none"/>
                <w:bottom w:val="${borderStyle}" w:sz="${isExec ? 12 : 6}" w:space="0" w:color="${isExec ? primary : borderHex}"/>
              </w:tblBorders>
            </w:tblPr>
            <w:tblGrid><w:gridCol w:w="${leftW}"/><w:gridCol w:w="${photoW}"/></w:tblGrid>
            <w:tr>
              <w:trPr><w:cantSplit/></w:trPr>
              <w:tc><w:tcPr><w:tcW w:w="${leftW}" w:type="dxa"/><w:vAlign w:val="center"/><w:tcMar><w:top w:w="140" w:type="dxa"/><w:bottom w:w="140" w:type="dxa"/></w:tcMar></w:tcPr>
                ${para(run(data.personal.fullName || '', { bold: true, color: isExec ? primary : strongHex, sz: 40, font: headFont }), { after: 35 })}
                ${para(run(data.personal.jobTitle || '', { bold: true, color: isExec ? mutedHex : primary, sz: 21, caps: isExec }), { after: 70 })}
                ${para(run(contactText, { color: mutedHex, sz: baseHalfPt - 2 }), { after: 0 })}
              </w:tc>
              <w:tc><w:tcPr><w:tcW w:w="${photoW}" w:type="dxa"/><w:vAlign w:val="center"/><w:tcMar><w:top w:w="120" w:type="dxa"/><w:bottom w:w="120" w:type="dxa"/></w:tcMar></w:tcPr>
                ${para(photoRun(22), { align: 'right', after: 0 })}
              </w:tc>
            </w:tr>
          </w:tbl>
        `
        : para(run(data.personal.fullName || '', { bold: true, color: isExec ? primary : strongHex, sz: 40, font: headFont }), {
            align: isExec ? 'center' : 'left',
            after: 35
          }) +
          para(run(data.personal.jobTitle || '', { bold: true, color: isExec ? mutedHex : primary, sz: 21, caps: isExec }), {
            align: isExec ? 'center' : 'left',
            after: 65
          }) +
          para(run(contactText, { color: mutedHex, sz: baseHalfPt - 2 }), {
            align: isExec ? 'center' : 'left',
            after: 130,
            borderBottom: true,
            borderStyle,
            borderSz: isExec ? 12 : 6,
            borderColor: primary
          });

      bodyContent = headerXml + visibleSections.map((sec) => renderSectionXml(sec, contentWidthTwips, false)).join('');
    }

    const documentXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"
  xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"
  xmlns:wp="http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing"
  xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main"
  xmlns:pic="http://schemas.openxmlformats.org/drawingml/2006/picture">
  <w:body>
    ${bodyContent}
    <w:sectPr>
      <w:pgSz w:w="${A4_W_TWIPS}" w:h="${A4_H_TWIPS}" w:orient="portrait"/>
      <w:pgMar w:top="${marginTwips}" w:right="${marginTwips}" w:bottom="${marginTwips}" w:left="${marginTwips}" w:header="567" w:footer="567" w:gutter="0"/>
    </w:sectPr>
  </w:body>
</w:document>`;

    const stylesXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:styles xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
  <w:docDefaults>
    <w:rPrDefault>
      <w:rPr>
        <w:rFonts w:ascii="${xmlEsc(asciiFont)}" w:hAnsi="${xmlEsc(asciiFont)}" w:eastAsia="${xmlEsc(khmerFont)}" w:cs="${xmlEsc(khmerFont)}"/>
        <w:color w:val="${inkHex}"/>
        <w:sz w:val="${baseHalfPt}"/>
        <w:szCs w:val="${baseHalfPt}"/>
        <w:lang w:val="en-US" w:eastAsia="km-KH" w:bidi="km-KH"/>
      </w:rPr>
    </w:rPrDefault>
    <w:pPrDefault>
      <w:pPr><w:spacing w:after="60" w:line="${lineRule}" w:lineRule="auto"/></w:pPr>
    </w:pPrDefault>
  </w:docDefaults>
  <w:style w:type="paragraph" w:default="1" w:styleId="Normal">
    <w:name w:val="Normal"/>
    <w:qFormat/>
  </w:style>
</w:styles>`;

    const settingsXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:settings xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
  <w:zoom w:percent="100"/>
  <w:compat>
    <w:compatSetting w:name="compatibilityMode" w:uri="http://schemas.microsoft.com/office/word" w:val="15"/>
  </w:compat>
</w:settings>`;

    const docRelsXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rIdStyles" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>
  <Relationship Id="rIdSettings" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/settings" Target="settings.xml"/>
  ${
    hasPhoto
      ? '<Relationship Id="rIdPhoto" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/image" Target="media/profile.jpg"/>'
      : ''
  }
</Relationships>`;

    const rootRelsXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/>
</Relationships>`;

    const contentTypesXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
  <Default Extension="xml" ContentType="application/xml"/>
  <Default Extension="jpg" ContentType="image/jpeg"/>
  <Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>
  <Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/>
  <Override PartName="/word/settings.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.settings+xml"/>
</Types>`;

    const entries = [
      { name: '[Content_Types].xml', data: contentTypesXml },
      { name: '_rels/.rels', data: rootRelsXml },
      { name: 'word/document.xml', data: documentXml },
      { name: 'word/styles.xml', data: stylesXml },
      { name: 'word/settings.xml', data: settingsXml },
      { name: 'word/_rels/document.xml.rels', data: docRelsXml }
    ];

    if (hasPhoto) {
      entries.push({ name: 'word/media/profile.jpg', data: photoMeta.bytes });
    }

    return buildZip(entries);
  }

  async function generateDocxBlob(data) {
    const photoMeta = data.settings.showPhoto && data.personal.photo ? await loadPhotoAsJpeg(data.personal.photo) : null;
    return createDocxBuilder(data, photoMeta);
  }

  async function exportToDocx(data) {
    const blob = await generateDocxBlob(data);
    const safeName = (data.personal.fullName || 'CV').trim().replace(/[^a-zA-Z0-9\u1780-\u17FF]+/g, '_');
    const tplSlug = (data.settings.template || 'modern').replace(/-/g, '_');
    const filename = `${safeName}_CV_${tplSlug}.docx`;

    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setTimeout(() => URL.revokeObjectURL(url), 1500);
    return filename;
  }

  window.CVDocxExporter = {
    generateDocxBlob,
    exportToDocx
  };
})();

export {};
