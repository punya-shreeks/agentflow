import React from "react"
import { Button } from "@/components/ui/button"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { availableLanguages } from "@/lib/translation"
import { Check, Globe } from "lucide-react"

interface TranslationSelectorProps {
  selectedLanguage: string
  onLanguageSelect: (language: string) => void
}

export function TranslationSelector({ selectedLanguage, onLanguageSelect }: TranslationSelectorProps) {
  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          className="h-9 w-9 rounded-full"
          title="Translate messages"
        >
          <Globe className="h-5 w-5" />
          <span className="sr-only">Translate</span>
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-56 p-0" align="end">
        <div className="p-2">
          <div className="text-sm font-medium py-1.5 px-2">Select language</div>
          <div className="grid grid-cols-1 gap-1 mt-1">
            {availableLanguages.map((language) => (
              <Button
                key={language.code}
                variant="ghost"
                className="justify-start h-8 px-2 text-sm"
                onClick={() => onLanguageSelect(language.code)}
              >
                <div className="flex items-center justify-between w-full">
                  <span>{language.name}</span>
                  {selectedLanguage === language.code && <Check className="h-4 w-4" />}
                </div>
              </Button>
            ))}
          </div>
        </div>
      </PopoverContent>
    </Popover>
  )
}