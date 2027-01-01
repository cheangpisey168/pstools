import * as React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { ImagePlus, RotateCcw, Trash2 } from 'lucide-react';
import type { Locale } from '@/config/site';
import { getDictionary } from '@/i18n';
import { useCvStore } from '@/features/cv-builder/stores/useCvStore';
import { DEFAULT_PROFILE_PHOTO } from '@/features/cv-builder/utils/defaultData';
import {
  compressProfilePhoto,
  getPhotoUploadErrorMessage
} from '@/features/cv-builder/services/imageProcessor';
import { personalFormSchema, type PersonalFormValues } from '@/lib/validation/cvSchema';
import type { PhotoShape } from '@/features/cv-builder/types/cv';

interface PersonalFormProps {
  lang: Locale;
  onToast: (msg: string) => void;
}

export function PersonalForm({ lang, onToast }: PersonalFormProps) {
  const dict = getDictionary(lang).cv;
  const personal = useCvStore((s) => s.data.personal);
  const settings = useCvStore((s) => s.data.settings);
  const activeDraftId = useCvStore((s) => s.activeDraftId);
  const updateData = useCvStore((s) => s.updateData);
  const fileRef = React.useRef<HTMLInputElement>(null);

  const {
    register,
    reset,
    formState: { errors }
  } = useForm<PersonalFormValues>({
    resolver: zodResolver(personalFormSchema),
    mode: 'onChange',
    defaultValues: {
      fullName: personal.fullName,
      jobTitle: personal.jobTitle,
      phone: personal.phone,
      email: personal.email,
      location: personal.location,
      linkedin: personal.linkedin,
      linkedinUrl: personal.linkedinUrl,
      github: personal.github,
      githubUrl: personal.githubUrl,
      website: personal.website
    }
  });

  // Sync form only when switching draft or resetting externally
  React.useEffect(() => {
    reset({
      fullName: personal.fullName,
      jobTitle: personal.jobTitle,
      phone: personal.phone,
      email: personal.email,
      location: personal.location,
      linkedin: personal.linkedin,
      linkedinUrl: personal.linkedinUrl,
      github: personal.github,
      githubUrl: personal.githubUrl,
      website: personal.website
    });
  }, [activeDraftId, reset]);

  function bindField(field: keyof PersonalFormValues) {
    const reg = register(field);
    return {
      ...reg,
      onChange: (e: React.ChangeEvent<HTMLInputElement>) => {
        reg.onChange(e);
        const value = e.target.value;
        updateData((prev) => ({
          ...prev,
          personal: {
            ...prev.personal,
            [field]: value
          }
        }));
      }
    };
  }

  async function handlePhotoUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await compressProfilePhoto(file);
      updateData((prev) => ({
        ...prev,
        personal: { ...prev.personal, photo: dataUrl },
        settings: { ...prev.settings, showPhoto: true }
      }));
      onToast(lang === 'km' ? 'បានធ្វើបច្ចុប្បន្នភាពរូបថតរួចរាល់។' : 'Profile photo updated.');
    } catch (err) {
      onToast(getPhotoUploadErrorMessage(err, lang));
    } finally {
      e.target.value = '';
    }
  }

  const inputCls =
    'w-full min-h-[40px] rounded-lg border border-[var(--border-strong)] bg-[var(--bg)] px-3 py-2 text-sm text-[var(--heading)] placeholder:text-[var(--muted)] focus:border-[var(--primary)] focus:outline-none';
  const labelCls = 'mb-1 block text-xs font-semibold text-[var(--body)]';

  return (
    <div className="space-y-5">
      {/* Photo Card */}
      <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4">
        <h3 className="mb-3 text-xs font-bold uppercase tracking-wider text-[var(--primary)]">
          {dict.photoHeading}
        </h3>
        <div className="flex items-center gap-4">
          <div className="h-16 w-14 shrink-0 overflow-hidden rounded-lg border border-[var(--border)] bg-[var(--surface-elevated)]">
            {personal.photo ? (
              <img
                src={personal.photo}
                alt="Profile preview"
                className="h-full w-full object-cover object-top"
              />
            ) : (
              <div className="grid h-full w-full place-items-center text-[11px] text-[var(--muted)]">
                No photo
              </div>
            )}
          </div>
          <div className="flex-1 space-y-2">
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => fileRef.current?.click()}
                className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg bg-[var(--primary)] px-3 py-1.5 text-xs font-semibold text-[var(--on-primary)] hover:bg-[var(--primary-hover)] cursor-pointer"
              >
                <ImagePlus className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{dict.uploadPhoto}</span>
              </button>
              <button
                type="button"
                onClick={() =>
                  updateData((prev) => ({
                    ...prev,
                    personal: { ...prev.personal, photo: DEFAULT_PROFILE_PHOTO },
                    settings: { ...prev.settings, showPhoto: true }
                  }))
                }
                className="inline-flex min-h-[34px] items-center gap-1 rounded-lg border border-[var(--border)] bg-[var(--surface-elevated)] px-2.5 py-1.5 text-xs font-medium text-[var(--heading)] hover:border-[var(--border-strong)] cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{dict.restorePhoto}</span>
              </button>
              <button
                type="button"
                onClick={() =>
                  updateData((prev) => ({
                    ...prev,
                    personal: { ...prev.personal, photo: '' }
                  }))
                }
                className="inline-flex min-h-[34px] items-center gap-1 rounded-lg px-2 py-1.5 text-xs font-medium text-[var(--danger)] hover:bg-[var(--danger-soft)] cursor-pointer"
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{dict.removePhoto}</span>
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-3 text-xs text-[var(--body)]">
              <label className="inline-flex items-center gap-1.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={settings.showPhoto}
                  onChange={(e) =>
                    updateData((prev) => ({
                      ...prev,
                      settings: { ...prev.settings, showPhoto: e.target.checked }
                    }))
                  }
                />
                <span>{dict.showPhoto}</span>
              </label>

              <select
                aria-label="Photo shape"
                value={settings.photoShape}
                onChange={(e) =>
                  updateData((prev) => ({
                    ...prev,
                    settings: { ...prev.settings, photoShape: e.target.value as PhotoShape }
                  }))
                }
                className="rounded-md border border-[var(--border)] bg-[var(--bg)] px-2 py-1 text-xs text-[var(--heading)]"
              >
                <option value="rounded">{lang === 'km' ? 'ជ្រុងមូល' : 'Rounded'}</option>
                <option value="circle">{lang === 'km' ? 'រង្វង់' : 'Circle'}</option>
                <option value="square">{lang === 'km' ? 'ការ៉េ' : 'Square'}</option>
              </select>
            </div>
          </div>
        </div>
        <input
          ref={fileRef}
          type="file"
          accept="image/*"
          onChange={handlePhotoUpload}
          className="hidden"
        />
      </div>

      {/* Personal & Contact Form */}
      <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4">
        <h3 className="mb-3 text-xs font-bold uppercase tracking-wider text-[var(--primary)]">
          {dict.personalHeading}
        </h3>

        <div className="space-y-3">
          <div>
            <label htmlFor="f-fullName" className={labelCls}>
              {dict.fullName}
            </label>
            <input id="f-fullName" type="text" className={inputCls} placeholder="e.g., Alex Morgan" {...bindField('fullName')} />
            {errors.fullName && (
              <p className="mt-1 text-xs text-[var(--danger)]">{dict.validationRequired}</p>
            )}
          </div>

          <div>
            <label htmlFor="f-jobTitle" className={labelCls}>
              {dict.jobTitle}
            </label>
            <input id="f-jobTitle" type="text" className={inputCls} placeholder="Senior Full-Stack Engineer" {...bindField('jobTitle')} />
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label htmlFor="f-phone" className={labelCls}>
                {dict.phone}
              </label>
              <input id="f-phone" type="text" className={inputCls} placeholder="+855 ..." {...bindField('phone')} />
            </div>
            <div>
              <label htmlFor="f-location" className={labelCls}>
                {dict.location}
              </label>
              <input id="f-location" type="text" className={inputCls} placeholder="Phnom Penh" {...bindField('location')} />
            </div>
          </div>

          <div>
            <label htmlFor="f-email" className={labelCls}>
              {dict.email}
            </label>
            <input id="f-email" type="email" className={inputCls} placeholder="alex.morgan@example.com" {...bindField('email')} />
            {errors.email && (
              <p className="mt-1 text-xs text-[var(--danger)]">{dict.validationEmail}</p>
            )}
          </div>

          <details className="space-y-3 border-t border-[var(--border)] pt-3">
            <summary className="cursor-pointer text-sm font-semibold text-[var(--heading)]">{dict.links}</summary>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label htmlFor="f-linkedin" className={labelCls}>
                {dict.linkedin}
              </label>
              <input id="f-linkedin" type="text" className={inputCls} placeholder="linkedin.com/in/..." {...bindField('linkedin')} />
            </div>
            <div>
              <label htmlFor="f-github" className={labelCls}>
                {dict.github}
              </label>
              <input id="f-github" type="text" className={inputCls} placeholder="github.com/..." {...bindField('github')} />
            </div>
          </div>

          <div>
            <label htmlFor="f-website" className={labelCls}>
              {dict.website}
            </label>
            <input id="f-website" type="text" className={inputCls} placeholder="https://portfolio.example.com" {...bindField('website')} />
          </div>
          </details>
        </div>
      </div>
    </div>
  );
}
