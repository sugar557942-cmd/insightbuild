import { NextResponse } from 'next/server';
import { Storage } from '@google-cloud/storage';
import fs from 'fs';
import path from 'path';

const isProd = process.env.NODE_ENV === 'production';

// GCS 설정
const storage = new Storage({
    projectId: process.env.GCP_PROJECT_ID,
    credentials: {
        client_email: process.env.GCP_CLIENT_EMAIL,
        private_key: process.env.GCP_PRIVATE_KEY?.replace(/\\n/g, '\n'),
    },
});

const bucketName =
    process.env.GCS_BUCKET_NAME || process.env.GCP_BUCKET_NAME || '';

const fileName = 'content.json';
const localDataPath = path.join(process.cwd(), 'data', 'content.json');

// GET: 콘텐츠 읽기
export async function readContent() {
    // 1) 운영 환경: GCS 에서만 읽기
    if (isProd) {
        if (!bucketName) {
            console.error('Content API: bucketName not set in production');
            return NextResponse.json(
                { error: 'Storage bucket is not configured' },
                { status: 500 },
            );
        }

        try {
            const bucket = storage.bucket(bucketName);
            const file = bucket.file(fileName);
            const [exists] = await file.exists();

            if (!exists) {
                console.error('Content API: content.json not found in GCS');
                return NextResponse.json(
                    { error: 'Content not found' },
                    { status: 404 },
                );
            }

            const [content] = await file.download();
            const data = JSON.parse(content.toString('utf8'));
            return NextResponse.json(data);
        } catch (error) {
            console.error('Content API: GCS read failed in production', error);
            return NextResponse.json(
                { error: 'Failed to load content from storage' },
                { status: 500 },
            );
        }
    }

    // 2) 개발 환경: GCS → 로컬 파일 순으로 읽기
    try {
        if (bucketName) {
            const bucket = storage.bucket(bucketName);
            const file = bucket.file(fileName);
            const [exists] = await file.exists();

            if (exists) {
                const [content] = await file.download();
                const data = JSON.parse(content.toString('utf8'));
                return NextResponse.json(data);
            }
        }
    } catch (error) {
        console.error('Content API (dev): GCS read failed', error);
    }

    try {
        if (fs.existsSync(localDataPath)) {
            const fileContents = fs.readFileSync(localDataPath, 'utf8');
            const data = JSON.parse(fileContents);
            return NextResponse.json(data);
        }
    } catch (error) {
        console.error('Content API (dev): Local read failed', error);
    }

    return NextResponse.json(
        { error: 'Failed to load content' },
        { status: 500 },
    );
}

// POST: 콘텐츠 저장
export async function saveContent(request: Request) {
    try {
        const body = await request.json();
        const contentString = JSON.stringify(body, null, 2);

        let gcsSuccess = false;
        let localSuccess = false;
        const errors: string[] = [];

        // 1. GCS 저장 시도 (설정된 경우)
        if (bucketName) {
            try {
                const bucket = storage.bucket(bucketName);
                const file = bucket.file(fileName);

                await file.save(contentString, {
                    contentType: 'application/json',
                    resumable: false,
                });
                gcsSuccess = true;
            } catch (error: unknown) {
                console.error('Content API: GCS Save Error', error);
                errors.push(`GCS: ${error instanceof Error ? error.message : String(error)}`);
            }
        } else if (isProd) {
            // 운영 환경인데 GCS가 없으면 로그
            console.warn('Content API: No GCS bucket configured in production.');
        }

        // In production the editor reads the bucket exclusively.
        if (isProd) {
            if (!gcsSuccess) throw new Error('Content store unavailable');
            return NextResponse.json({ success: true, savedTo: { gcs: true, local: false, env: 'prod' } });
        }
        try {
            const dir = path.dirname(localDataPath);
            if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
            fs.writeFileSync(localDataPath, contentString, 'utf8');
            localSuccess = true;
            console.log(`[API] Saved to local: ${localDataPath}`);
        } catch (error: unknown) {
            console.error('Content API: Local FS Save Error', error);
            errors.push(`Local: ${error instanceof Error ? error.message : String(error)}`);
        }

        // 3. 결과 응답
        if (gcsSuccess || localSuccess) {
            return NextResponse.json({
                success: true,
                message: 'Content saved successfully',
                savedTo: { gcs: gcsSuccess, local: localSuccess, env: isProd ? 'prod' : 'dev' },
            });
        }

        // 4. 모두 실패
        throw new Error(`Failed to save content. Errors: ${errors.join(', ')}`);

    } catch (error: unknown) {
        console.error('Content Update Error:', error);
        return NextResponse.json(
            { error: 'Failed to update content', details: '저장소 연결을 확인해 주세요.' },
            { status: 500 },
        );
    }
}
