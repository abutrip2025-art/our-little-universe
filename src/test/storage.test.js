import { beforeEach, describe, expect, it, vi } from 'vitest';

const mockCreateSignedUrls = vi.fn();
const mockGetPublicUrl = vi.fn();
const mockRemove = vi.fn();

vi.mock('../lib/supabase', () => ({
  STORAGE_BUCKET: 'our-private-memories',
  isSupabaseConfigured: true,
  supabase: {
    storage: {
      from: () => ({
        createSignedUrls: mockCreateSignedUrls,
        getPublicUrl: mockGetPublicUrl,
        remove: mockRemove,
      }),
    },
  },
}));

import {
  deleteStoragePhotos,
  deriveThumbPath,
  getPhotoUrls,
  getSignedPhotoUrls,
  validateAudioFile,
  validateImageFile,
} from '../lib/storage';

describe('storage utilities — validation, private signed URLs, and thumbnails', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('validates supported image formats (JPG, JPEG, PNG, WEBP) and rejects invalid types', () => {
    const jpg = new File(['abc'], 'photo.jpg', { type: 'image/jpeg' });
    const png = new File(['abc'], 'photo.png', { type: 'image/png' });
    const webp = new File(['abc'], 'photo.webp', { type: 'image/webp' });
    const exe = new File(['abc'], 'script.exe', { type: 'application/octet-stream' });

    expect(validateImageFile(jpg)).toBeNull();
    expect(validateImageFile(png)).toBeNull();
    expect(validateImageFile(webp)).toBeNull();
    expect(validateImageFile(exe)).toMatch(/not a supported image/i);
  });

  it('validates supported audio formats for Our Song', () => {
    const mp3 = new File(['abc'], 'our-song.mp3', { type: 'audio/mpeg' });
    const txt = new File(['abc'], 'notes.txt', { type: 'text/plain' });

    expect(validateAudioFile(mp3)).toBeNull();
    expect(validateAudioFile(txt)).toMatch(/not a supported audio/i);
  });

  it('derives private thumbnail paths inside photos/<id>/thumbs/', () => {
    expect(deriveThumbPath('photos/mem-1/abc.jpg')).toBe(
      'photos/mem-1/thumbs/abc.webp'
    );
    expect(deriveThumbPath('music/song.mp3')).toBeNull();
  });

  it('fetches private signed URLs with thumbnail fallback', async () => {
    mockCreateSignedUrls
      .mockResolvedValueOnce({
        data: [
          {
            path: 'photos/m1/a.jpg',
            signedUrl: 'https://signed.example.com/full-a',
            error: null,
          },
          {
            path: 'photos/m1/b.png',
            signedUrl: 'https://signed.example.com/full-b',
            error: null,
          },
        ],
      })
      .mockResolvedValueOnce({
        data: [
          {
            path: 'photos/m1/thumbs/a.webp',
            signedUrl: 'https://signed.example.com/thumb-a',
            error: null,
          },
        ],
      });

    const result = await getSignedPhotoUrls([
      'photos/m1/a.jpg',
      'photos/m1/b.png',
    ]);

    expect(result['photos/m1/a.jpg']).toEqual({
      url: 'https://signed.example.com/full-a',
      thumbUrl: 'https://signed.example.com/thumb-a',
    });
    expect(result['photos/m1/b.png']).toEqual({
      url: 'https://signed.example.com/full-b',
      thumbUrl: 'https://signed.example.com/full-b',
    });
  });

  it('resolves public read URLs for photos and thumbnails', async () => {
    mockGetPublicUrl.mockImplementation((path) => ({
      data: { publicUrl: `https://public.example.com/${path}` },
    }));

    const result = await getPhotoUrls(['photos/m1/a.jpg']);
    expect(result['photos/m1/a.jpg']).toEqual({
      url: 'https://public.example.com/photos/m1/a.jpg',
      thumbUrl: 'https://public.example.com/photos/m1/thumbs/a.webp',
    });
  });

  it('deletes both original photo paths and derived thumbnail paths', async () => {
    mockRemove.mockResolvedValueOnce({ error: null });
    await deleteStoragePhotos(['photos/m1/a.jpg']);
    expect(mockRemove).toHaveBeenCalledWith([
      'photos/m1/a.jpg',
      'photos/m1/thumbs/a.webp',
    ]);
  });
});
