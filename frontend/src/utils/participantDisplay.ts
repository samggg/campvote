export function getInitials(name: string): string {
  return name.split(' ').map(part => part[0]).slice(0, 2).join('')
}

export function formatBirthDate(birthDate: string): string {
  return new Date(birthDate + 'T00:00:00').toLocaleDateString('pt-BR')
}
