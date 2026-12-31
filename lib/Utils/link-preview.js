/**
 * File: lib/Utils/link-preview.js
 * Purpose: Utility module for link preview inside Gitplog.
 */












// Module imports.
import { Boom } from '@hapi/boom';
import { prepareWAMessageMedia } from './messages.js';
import { buildLinkPreview, extractImageThumb, getHttpStream, prepareLinkPreviewImage } from './messages-media.js';
// Internal value: THUMBNAIL_WIDTH_PX.
const THUMBNAIL_WIDTH_PX = 192;
 
// Internal value: getCompressedJpegThumbnail.
const getCompressedJpegThumbnail = async (url, { thumbnailWidth, fetchOpts }) => {
    const stream = await getHttpStream(url, fetchOpts);
    const result = await extractImageThumb(stream, thumbnailWidth);
    return result;
};






// Exported value: prepareRichPreviewContent.
export const prepareRichPreviewContent = async (content, options = {}) => {
    const { sock, upload, logger, thumbnailWidth = 320 } = options;
    const {
        richPreview: _richPreview,
        text: previewLink,
        previewTitle,
        previewDescription,
        previewImage,
        status: _status,
        statusJidList: _statusJidList,
        backgroundColor: _backgroundColor,
        font: _font,
        groupStatus: _groupStatus,
        private: _privateAudience,
        quoted: _quoted,
        ...restContent
    } = content || {};

    if (!previewLink || typeof previewLink !== 'string') {
        throw new Boom('richPreview requires a `text` field containing the URL', { statusCode: 400 });
    }

    const preview = await buildLinkPreview(
        previewLink,
        sock,
        {
            customTitle: previewTitle || '',
            customDesc: previewDescription || '',
            customImage: Buffer.isBuffer(previewImage) ? previewImage : null
        }
    );

    let imageBuffer = preview.imageBuffer;
    if (!imageBuffer && typeof previewImage === 'string') {
        try {
            const res = await fetch(previewImage);
            if (res.ok) imageBuffer = Buffer.from(await res.arrayBuffer());
        }
        catch (err) {
            logger?.warn({ err }, 'richPreview: failed to fetch previewImage URL');
        }
    }

    const title = previewTitle || preview.title || '';
    const description = previewDescription || preview.description || '';
    let highQualityThumbnail = null;
    let jpegThumbnail = null;

    if (imageBuffer) {
        try {
            const normalized = await prepareLinkPreviewImage(imageBuffer, { thumbnailWidth });
            jpegThumbnail = normalized.thumbnail || null;
            if (upload) {
                const prepared = await prepareWAMessageMedia(
                    {
                        image: normalized.buffer,
                        mimetype: normalized.mimetype || 'image/jpeg',
                        ...(normalized.width ? { width: normalized.width, height: normalized.height } : {}),
                        ...(jpegThumbnail ? { jpegThumbnail } : {})
                    },
                    { upload, mediaTypeOverride: 'thumbnail-link' }
                );
                highQualityThumbnail = prepared.imageMessage || null;
                if (!jpegThumbnail && highQualityThumbnail?.jpegThumbnail) {
                    jpegThumbnail = Buffer.from(highQualityThumbnail.jpegThumbnail);
                }
            }
        }
        catch (err) {
            logger?.warn({ err }, 'richPreview: failed to prepare thumbnail-link media');
        }
    }

    const linkPreview = {
        'matched-text': previewLink,
        'canonical-url': previewLink,
        title,
        description,
        previewType: 5,
        ...(jpegThumbnail ? { jpegThumbnail } : {}),
        ...(highQualityThumbnail ? { highQualityThumbnail } : {})
    };

    return {
        previewLink,
        title,
        description,
        imageBuffer,
        jpegThumbnail,
        highQualityThumbnail,
        linkPreview,
        restContent
    };
};
// Exported value: getUrlInfo.
export const getUrlInfo = async (text, opts = {
    thumbnailWidth: THUMBNAIL_WIDTH_PX,
    fetchOpts: { timeout: 3000 }
}) => {
    try {
        
        const retries = 0;
        const maxRetry = 5;
        const { getLinkPreview } = await import('link-preview-js');
        let previewLink = text;
        if (!text.startsWith('https://') && !text.startsWith('http://')) {
            previewLink = 'https://' + previewLink;
        }
        const info = await getLinkPreview(previewLink, {
            ...opts.fetchOpts,
            followRedirects: 'follow',
            handleRedirects: (baseURL, forwardedURL) => {
                const urlObj = new URL(baseURL);
                const forwardedURLObj = new URL(forwardedURL);
                if (retries >= maxRetry) {
                    return false;
                }
                if (forwardedURLObj.hostname === urlObj.hostname ||
                    forwardedURLObj.hostname === 'www.' + urlObj.hostname ||
                    'www.' + forwardedURLObj.hostname === urlObj.hostname) {
                    retries + 1;
                    return true;
                }
                else {
                    return false;
                }
            },
            headers: opts.fetchOpts?.headers
        });
        if (info && 'title' in info && info.title) {
            const [image] = info.images;
            const urlInfo = {
                'canonical-url': info.url,
                'matched-text': text,
                title: info.title,
                description: info.description,
                originalThumbnailUrl: image
            };
            if (opts.uploadImage) {
                const { imageMessage } = await prepareWAMessageMedia({ image: { url: image } }, {
                    upload: opts.uploadImage,
                    mediaTypeOverride: 'thumbnail-link',
                    options: opts.fetchOpts
                });
                urlInfo.jpegThumbnail = imageMessage?.jpegThumbnail ? Buffer.from(imageMessage.jpegThumbnail) : undefined;
                urlInfo.highQualityThumbnail = imageMessage || undefined;
            }
            else {
                try {
                    urlInfo.jpegThumbnail = image ? (await getCompressedJpegThumbnail(image, opts)).buffer : undefined;
                }
                catch (error) {
                    opts.logger?.debug({ err: error.stack, url: previewLink }, 'error in generating thumbnail');
                }
            }
            return urlInfo;
        }
    }
    catch (error) {
        if (!error.message.includes('receive a valid')) {
            throw error;
        }
    }
};