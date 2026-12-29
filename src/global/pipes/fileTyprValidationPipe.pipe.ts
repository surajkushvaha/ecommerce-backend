import { FileValidator } from '@nestjs/common';
import { parse } from 'file-type-mime';
export interface TypeValidatorOptions {
    fileType: string[];
}

export class FileTypeValidatorPipe extends FileValidator {
    private _allowedMimeTypes: string[];

    constructor(protected readonly validationOptions: TypeValidatorOptions) {
        super(validationOptions);
        this._allowedMimeTypes = this.validationOptions.fileType;
    }

    public isValid(file?: Express.Multer.File): boolean {
        if (!file) return false;
        const mime = parse(new Uint8Array(file.buffer).buffer)?.mime;
        // The declared type must match the real content, because the saved
        // file's extension is taken from it.
        return mime === file.mimetype && this._allowedMimeTypes.includes(mime);
    }

    public buildErrorMessage(): string {
        return `Upload not allowed. Upload only files of type: ${this._allowedMimeTypes.join(
            ', ',
        )}`;
    }
}