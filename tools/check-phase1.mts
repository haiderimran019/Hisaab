/* A green build is not proof of human IRIS verification. Keep the launch gate separate. */
import {irisStatus} from '../src/iris';
const year=Number(process.argv[2]||2026);if(![2026,2027].includes(year))throw Error('Choose a supported tax year.');const status=irisStatus(year);
if(!status.ready){console.error(`BLOCKED: TY${year} individual-return IRIS map still needs verified human transcription: ${status.missing.join(', ')}`);process.exitCode=2;}else console.log(`TY${year} required IRIS entries have complete verification metadata. Human transcription evidence must remain in review.`);
