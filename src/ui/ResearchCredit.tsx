export const researchName = 'NLT143 RESEARCH'
export const researchHandle = '@davidtphung'

export function ResearchCredit() {
  return (
    <div className="research-credit">
      <strong>{researchName}</strong>
      <a href="https://x.com/davidtphung" target="_blank" rel="noopener noreferrer">
        {researchHandle}
      </a>
    </div>
  )
}
