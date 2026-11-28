import {installWhisperCpp, downloadWhisperModel} from '@remotion/install-whisper-cpp';
const folder = '/home/user/whisper';
await installWhisperCpp({to: folder, version: '1.5.5'});
await downloadWhisperModel({model: 'large-v3-turbo', folder});
console.log('whisper ready');
