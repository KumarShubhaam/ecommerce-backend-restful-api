import bcrypt from 'bcrypt';


export async function encryptPlainText(plainText: string, salt: number = 10): Promise<string | null> {
  const hashedString = await bcrypt.hash(plainText, salt);
  if(!hashedString){
    return null;
  }
  return hashedString;
}

export function isWeakPassword(plainTextPassword: string): boolean {
  const strongPasswordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*[0-9])(?=.*[*@!#$%])[A-Za-z0-9*@!#$%]{6,}$/;
  return !strongPasswordRegex.test(plainTextPassword)
}

export function validateEmail(email: string): boolean {
  const regex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
  return regex.test(email);
}

export function validateMobileNumber(number: string): boolean {
  const regex = /^[0-9]{10}$/
  return regex.test(number)
}