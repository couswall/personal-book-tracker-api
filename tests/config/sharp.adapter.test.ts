import sharp from 'sharp';
import {SharpAdapter} from '@config/sharp.adapter';
import {AVATAR_ERRORS, AVATAR_UPLOAD} from '@domain/constants/avatar.constants';

const createImage = (width: number, height: number) =>
    sharp({create: {width, height, channels: 3, background: '#3366ff'}});

describe('SharpAdapter.toAvatar()', () => {
    const adapter = new SharpAdapter();

    test('should convert a PNG into a square WebP of the avatar size', async () => {
        const png = await createImage(800, 600).png().toBuffer();

        const result = await adapter.toAvatar(png);
        const metadata = await sharp(result).metadata();

        expect(metadata.format).toBe('webp');
        expect(metadata.width).toBe(AVATAR_UPLOAD.OUTPUT_SIZE);
        expect(metadata.height).toBe(AVATAR_UPLOAD.OUTPUT_SIZE);
    });

    test('should remove EXIF metadata such as GPS data', async () => {
        const jpeg = await createImage(300, 300)
            .jpeg()
            .withExif({IFD0: {Copyright: 'secret-owner'}})
            .toBuffer();
        expect((await sharp(jpeg).metadata()).exif).toBeDefined();

        const result = await adapter.toAvatar(jpeg);

        expect((await sharp(result).metadata()).exif).toBeUndefined();
    });

    test('should reject SVG images', async () => {
        const svg = Buffer.from(
            '<svg xmlns="http://www.w3.org/2000/svg" width="10" height="10"><script>alert(1)</script></svg>'
        );

        await expect(adapter.toAvatar(svg)).rejects.toThrow(AVATAR_ERRORS.INVALID_IMAGE);
    });

    test('should reject GIF images', async () => {
        const gif = await createImage(20, 20).gif().toBuffer();

        await expect(adapter.toAvatar(gif)).rejects.toThrow(AVATAR_ERRORS.INVALID_IMAGE);
    });

    test('should reject files that are not images even if named like one', async () => {
        const fakePng = Buffer.from('this is plain text pretending to be avatar.png');

        await expect(adapter.toAvatar(fakePng)).rejects.toThrow(
            AVATAR_ERRORS.INVALID_IMAGE
        );
    });

    test('should reject images whose dimensions exceed the pixel limit', async () => {
        const huge = await createImage(5000, 4000).png({compressionLevel: 9}).toBuffer();

        await expect(adapter.toAvatar(huge)).rejects.toThrow(
            AVATAR_ERRORS.IMAGE_TOO_LARGE
        );
    });

    test('should reject a truncated image', async () => {
        const png = await createImage(300, 300).png().toBuffer();
        const truncated = png.subarray(0, Math.floor(png.length / 2));

        await expect(adapter.toAvatar(truncated)).rejects.toThrow(
            AVATAR_ERRORS.INVALID_IMAGE
        );
    });
});
