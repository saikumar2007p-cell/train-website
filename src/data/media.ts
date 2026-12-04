export interface MediaManifest {
  keyframes: {
    masterReference: string;
    k1Wake: string;
    k2Departure: string;
    k3Corridor: string;
    k4Overlook: string;
    e1Assembled: string;
    e2Exploded: string;
  };
  videos: {
    clip1: string;
    clip2: string;
    clip3: string;
    exploded: string;
  };
  sequences: {
    clip1Frames: string[];
    clip2Frames: string[];
    clip3Frames: string[];
    explodedFrames: string[];
  };
}

const buildFrameSequence = (folder: string, count = 200): string[] =>
  Array.from({ length: count }, (_, idx) => {
    const num = String(idx + 1).padStart(3, '0');
    return `/media/${folder}/ezgif-frame-${num}.jpg`;
  });

/**
 * Logical asset mapping derived strictly from the four provided frame archives
 * extracted into public/media/{clip1,clip2,clip3,flow_clip} and their separate
 * derivative MP4 encodes in public/media/videos/.
 */
export const MEDIA: MediaManifest = {
  keyframes: {
    masterReference: '/media/flow_clip/ezgif-frame-001.jpg',
    k1Wake: '/media/clip1/ezgif-frame-001.jpg',
    k2Departure: '/media/clip2/ezgif-frame-001.jpg',
    k3Corridor: '/media/clip2/ezgif-frame-200.jpg',
    k4Overlook: '/media/clip3/ezgif-frame-200.jpg',
    e1Assembled: '/media/flow_clip/ezgif-frame-001.jpg',
    e2Exploded: '/media/flow_clip/ezgif-frame-200.jpg',
  },
  videos: {
    clip1: '/media/videos/clip1.mp4',
    clip2: '/media/videos/clip2.mp4',
    clip3: '/media/videos/clip3.mp4',
    exploded: '/media/videos/exploded.mp4',
  },
  sequences: {
    clip1Frames: buildFrameSequence('clip1'),
    clip2Frames: buildFrameSequence('clip2'),
    clip3Frames: buildFrameSequence('clip3'),
    explodedFrames: buildFrameSequence('flow_clip'),
  },
};
